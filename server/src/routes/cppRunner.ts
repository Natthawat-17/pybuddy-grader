import { Router } from 'express';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { requireAuth } from '../authMiddleware.js';

export const cppRunnerRouter = Router();

const MAX_CONCURRENT_JOBS = 2;
const COMPILE_TIMEOUT_MS = 10000;
const RUN_TIMEOUT_MS = 3000;
const MAX_OUTPUT_BYTES = 256 * 1024;
const MAX_CODE_CHARS = 60000;

let activeJobs = 0;
const waitQueue: Array<() => void> = [];

async function acquireSlot(): Promise<void> {
  if (activeJobs < MAX_CONCURRENT_JOBS) {
    activeJobs += 1;
    return;
  }
  await new Promise<void>((resolve) => {
    waitQueue.push(resolve);
  });
  activeJobs += 1;
}

function releaseSlot(): void {
  activeJobs = Math.max(0, activeJobs - 1);
  const next = waitQueue.shift();
  if (next) next();
}

export function isGppAvailable(): boolean {
  const res = spawnSync('g++', ['--version'], { encoding: 'utf8' });
  return res.status === 0;
}

const FORBIDDEN_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\b(std::)?system\s*\(/, reason: 'ไม่อนุญาตให้ใช้คำสั่ง system()' },
  { pattern: /\bpopen\s*\(/, reason: 'ไม่อนุญาตให้ใช้คำสั่ง popen()' },
  { pattern: /\bfork\s*\(/, reason: 'ไม่อนุญาตให้ใช้คำสั่ง fork()' },
  { pattern: /\bexec(l|le|lp|v|ve|vp|vpe)\s*\(/, reason: 'ไม่อนุญาตให้ใช้คำสั่ง exec*()' },
  { pattern: /\bsyscall\s*\(/, reason: 'ไม่อนุญาตให้ใช้คำสั่ง syscall()' },
  { pattern: /<\s*(unistd|sys\/socket|netinet\/in|arpa\/inet|filesystem|windows)\.h\s*>|<\s*filesystem\s*>/, reason: 'ไม่อนุญาตให้ใช้ไลบรารีระดับระบบ (System Header)' },
  { pattern: /#\s*include\s*["<]\s*(\/|\\|\.\.)/, reason: 'ไม่อนุญาตให้ #include ไฟล์จากโฟลเดอร์ภายนอก' },
];

function checkCodeSafety(code: string): string | null {
  if (code.length > MAX_CODE_CHARS) {
    return 'โค้ดยาวเกินขีดจำกัดที่ระบบรองรับ';
  }
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(code)) {
      return rule.reason;
    }
  }
  return null;
}

interface SpawnResult {
  code: number | null;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  outputExceeded: boolean;
  executionMs: number;
}

function runProcess(
  command: string,
  args: string[],
  options: { cwd: string; stdin?: string; timeoutMs: number }
): Promise<SpawnResult> {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const child = spawn(command, args, {
      cwd: options.cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let stdoutBytes = 0;
    let stderrBytes = 0;
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let timedOut = false;
    let outputExceeded = false;
    let settled = false;

    const killChild = () => {
      try {
        child.kill('SIGKILL');
      } catch {
        // ignore
      }
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killChild();
    }, options.timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      stdoutBytes += chunk.length;
      if (stdoutBytes > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        killChild();
        return;
      }
      stdoutChunks.push(chunk);
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderrBytes += chunk.length;
      if (stderrBytes > MAX_OUTPUT_BYTES) {
        outputExceeded = true;
        killChild();
        return;
      }
      stderrChunks.push(chunk);
    });

    const finalize = (code: number | null, signal: NodeJS.Signals | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        code,
        signal,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        timedOut,
        outputExceeded,
        executionMs: Math.round(performance.now() - startedAt),
      });
    };

    child.on('error', (err) => {
      stderrChunks.push(Buffer.from(err.message, 'utf8'));
      finalize(1, null);
    });

    child.on('close', (code, signal) => {
      finalize(code, signal);
    });

    try {
      if (options.stdin) {
        child.stdin.write(options.stdin);
      }
      child.stdin.end();
    } catch {
      // ignore EPIPE if process exited early
    }
  });
}

interface CppTestCaseInput {
  id?: string;
  stdin?: string;
  files?: Record<string, string>;
  readOutputFile?: string;
}

cppRunnerRouter.post('/cpp', requireAuth, async (req, res) => {
  const code = String(req.body?.code ?? '');
  const testCases = Array.isArray(req.body?.testCases)
    ? (req.body.testCases as CppTestCaseInput[]).slice(0, 20)
    : [];

  if (!code.trim()) {
    res.status(400).json({ error: 'กรุณาเขียนโค้ด C++ ก่อนกดรัน' });
    return;
  }

  const safetyIssue = checkCodeSafety(code);
  if (safetyIssue) {
    res.json({
      compiled: false,
      compileError: `SECURITY_BLOCKED: ${safetyIssue}`,
      results: [],
    });
    return;
  }

  await acquireSlot();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pybuddy-cpp-'));

  try {
    const srcPath = path.join(tmpDir, 'main.cpp');
    const binName = process.platform === 'win32' ? 'prog.exe' : 'prog';
    const binPath = path.join(tmpDir, binName);

    fs.writeFileSync(srcPath, code, 'utf8');

    const compileRes = await runProcess(
      'g++',
      ['-std=c++17', '-O2', '-o', binPath, srcPath],
      { cwd: tmpDir, timeoutMs: COMPILE_TIMEOUT_MS }
    );

    if (compileRes.timedOut) {
      res.json({
        compiled: false,
        compileError: 'COMPILE_TIMEOUT: ใช้เวลาคอมไพล์นานเกินกำหนด (10 วินาที)',
        results: [],
      });
      return;
    }

    if (compileRes.code !== 0) {
      const cleaned = compileRes.stderr
        .replaceAll(srcPath, 'main.cpp')
        .replaceAll(tmpDir, '.')
        .trim();
      res.json({
        compiled: false,
        compileError: cleaned || 'Compile Error: ไม่สามารถคอมไพล์โค้ด C++ ได้',
        results: [],
      });
      return;
    }

    const outputs = [];
    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const caseDir = path.join(tmpDir, `case_${i}`);
      fs.mkdirSync(caseDir, { recursive: true });

      if (tc.files && typeof tc.files === 'object') {
        for (const [fname, content] of Object.entries(tc.files)) {
          const safeName = path.basename(fname);
          fs.writeFileSync(path.join(caseDir, safeName), String(content ?? ''), 'utf8');
        }
      }

      const runRes = await runProcess(binPath, [], {
        cwd: caseDir,
        stdin: tc.stdin ?? '',
        timeoutMs: RUN_TIMEOUT_MS,
      });

      let error: string | null = null;
      if (runRes.timedOut) {
        error = 'TIMEOUT_EXCEEDED: โปรแกรมรันนานเกินเวลาที่กำหนด (3 วินาที)';
      } else if (runRes.outputExceeded) {
        error = 'OUTPUT_LIMIT_EXCEEDED: โปรแกรมพิมพ์ข้อความออกมามากเกินไป (อาจติดลูปไม่รู้จบ)';
      } else if (runRes.signal) {
        error = `RUNTIME_SIGNAL (${runRes.signal}): โปรแกรมหยุดทำงานผิดปกติ`;
      } else if (runRes.code !== 0) {
        error =
          runRes.stderr.trim() ||
          `RUNTIME_ERROR (exit code ${runRes.code}): โปรแกรมจบการทำงานแบบมีข้อผิดพลาด`;
      }

      let fileExists = false;
      let fileContent: string | null = null;
      if (tc.readOutputFile) {
        const safeOut = path.basename(tc.readOutputFile);
        const outPath = path.join(caseDir, safeOut);
        if (fs.existsSync(outPath)) {
          fileExists = true;
          fileContent = fs.readFileSync(outPath, 'utf8');
        }
      }

      outputs.push({
        id: tc.id ?? `tc${i + 1}`,
        stdout: runRes.stdout,
        stderr: runRes.stderr,
        error,
        timedOut: runRes.timedOut,
        fileExists,
        fileContent,
        executionMs: runRes.executionMs,
      });
    }

    res.json({
      compiled: true,
      compileMs: compileRes.executionMs,
      results: outputs,
    });
  } finally {
    releaseSlot();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error on Windows if handle lags briefly
    }
  }
});
