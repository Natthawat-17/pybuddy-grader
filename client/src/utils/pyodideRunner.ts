export type PyodideEngineStatus =
  | 'idle'
  | 'loading-pyodide'
  | 'loading-packages'
  | 'ready';

export interface RunPythonOptions {
  code: string;
  stdin?: string;
  files?: Record<string, string>;
  packages?: string[];
  functionTestCode?: string;
  readOutputFile?: string;
  timeoutMs?: number;
}

export interface RunPythonOutput {
  stdout: string;
  stderr: string;
  error: string | null;
  fileExists: boolean;
  fileContent: string | null;
  executionMs: number;
  timedOut?: boolean;
}

type StatusListener = (status: PyodideEngineStatus, detail?: string[]) => void;

class PyodideRunner {
  private worker: Worker | null = null;
  private reqId = 0;
  private isReady = false;
  private loadedPackages = new Set<string>();
  private listeners = new Set<StatusListener>();
  private currentStatus: PyodideEngineStatus = 'idle';

  onStatusChange(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.currentStatus);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitStatus(status: PyodideEngineStatus, detail?: string[]) {
    this.currentStatus = status;
    for (const fn of this.listeners) fn(status, detail);
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('../workers/pyodide.worker.ts', import.meta.url),
        { type: 'module' }
      );
      this.isReady = false;
      this.loadedPackages.clear();
    }
    return this.worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.isReady = false;
      this.loadedPackages.clear();
      this.emitStatus('idle');
    }
  }

  async run(options: RunPythonOptions): Promise<RunPythonOutput> {
    const worker = this.ensureWorker();
    const id = ++this.reqId;

    const needsBootstrap =
      !this.isReady ||
      (options.packages || []).some((pkg) => !this.loadedPackages.has(pkg));

    // Allow longer timeout when Pyodide or NumPy/Pandas is downloading for the first time
    const effectiveTimeout = needsBootstrap
      ? Math.max(options.timeoutMs ?? 5000, 60000)
      : (options.timeoutMs ?? 5000);

    return new Promise<RunPythonOutput>((resolve) => {
      let finished = false;
      let timer: ReturnType<typeof setTimeout> | null = null;

      const startTimer = (ms: number) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          if (finished) return;
          finished = true;
          worker.removeEventListener('message', onMessage);
          worker.removeEventListener('error', onError);
          this.resetWorker();
          resolve({
            stdout: '',
            stderr: '',
            error: 'TIMEOUT_EXCEEDED: โปรแกรมรันนานเกินเวลาที่กำหนด (5 วินาที)',
            fileExists: false,
            fileContent: null,
            executionMs: ms,
            timedOut: true,
          });
        }, ms);
      };

      const onMessage = (ev: MessageEvent) => {
        const msg = ev.data;
        if (msg.type === 'status') {
          this.emitStatus(msg.status as PyodideEngineStatus, msg.packages);
          if (msg.status === 'ready') {
            this.isReady = true;
            for (const p of options.packages || []) this.loadedPackages.add(p);
            // Once runtime & packages are loaded, tighten timeout to strict execution limit
            startTimer(options.timeoutMs ?? 5000);
          }
          return;
        }
        if (msg.type === 'result' && msg.id === id) {
          if (finished) return;
          finished = true;
          if (timer) clearTimeout(timer);
          worker.removeEventListener('message', onMessage);
          worker.removeEventListener('error', onError);
          this.isReady = true;
          for (const p of options.packages || []) this.loadedPackages.add(p);
          resolve({
            stdout: msg.stdout ?? '',
            stderr: msg.stderr ?? '',
            error: msg.error ?? null,
            fileExists: Boolean(msg.fileExists),
            fileContent: msg.fileContent ?? null,
            executionMs: msg.executionMs ?? 0,
          });
        }
      };

      const onError = (err: ErrorEvent) => {
        if (finished) return;
        finished = true;
        if (timer) clearTimeout(timer);
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        this.resetWorker();
        resolve({
          stdout: '',
          stderr: '',
          error: `Worker Error: ${err.message}`,
          fileExists: false,
          fileContent: null,
          executionMs: 0,
        });
      };

      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
      startTimer(effectiveTimeout);

      worker.postMessage({
        id,
        type: 'run',
        code: options.code,
        stdin: options.stdin ?? '',
        files: options.files ?? {},
        packages: options.packages ?? [],
        functionTestCode: options.functionTestCode,
        readOutputFile: options.readOutputFile,
      });
    });
  }
}

export const pyodideRunner = new PyodideRunner();
