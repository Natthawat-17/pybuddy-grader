/// <reference lib="webworker" />

interface PyodideInterface {
  loadPackage: (packages: string | string[]) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
    delete: (key: string) => void;
  };
  FS: {
    mkdirTree: (path: string) => void;
    readdir: (path: string) => string[];
    stat: (path: string) => { mode: number };
    isDir: (mode: number) => boolean;
    unlink: (path: string) => void;
    rmdir: (path: string) => void;
    writeFile: (path: string, data: string, opts?: { encoding: 'utf8' }) => void;
    readFile: (path: string, opts?: { encoding: 'utf8' }) => string;
    analyzePath: (path: string) => { exists: boolean };
  };
}

interface WorkerRequest {
  id: number;
  type: 'run';
  code: string;
  stdin: string;
  files: Record<string, string>;
  packages: string[];
  functionTestCode?: string;
  readOutputFile?: string;
}

const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
let pyodidePromise: Promise<PyodideInterface> | null = null;
const loadedPackages = new Set<string>();

async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    self.postMessage({ type: 'status', status: 'loading-pyodide' });
    pyodidePromise = (async () => {
      const mod = await import(/* @vite-ignore */ `${PYODIDE_BASE_URL}pyodide.mjs`);
      const py = (await mod.loadPyodide({
        indexURL: PYODIDE_BASE_URL,
      })) as PyodideInterface;
      self.postMessage({ type: 'status', status: 'ready' });
      return py;
    })();
  }
  return pyodidePromise;
}

function cleanDirectory(py: PyodideInterface, dirPath: string): void {
  if (!py.FS.analyzePath(dirPath).exists) {
    py.FS.mkdirTree(dirPath);
    return;
  }
  const entries = py.FS.readdir(dirPath);
  for (const name of entries) {
    if (name === '.' || name === '..') continue;
    const full = `${dirPath}/${name}`;
    const stat = py.FS.stat(full);
    if (py.FS.isDir(stat.mode)) {
      cleanDirectory(py, full);
      py.FS.rmdir(full);
    } else {
      py.FS.unlink(full);
    }
  }
}

const RUNNER_HARNESS = `
import sys, io, os, traceback, json

def _pybuddy_exec(user_code, stdin_text, func_test_code, read_output_file):
    os.chdir('/work')
    old_stdin, old_stdout, old_stderr = sys.stdin, sys.stdout, sys.stderr
    buf_out = io.StringIO()
    buf_err = io.StringIO()
    sys.stdin = io.StringIO(stdin_text)
    sys.stdout = buf_out
    sys.stderr = buf_err
    error_text = None
    try:
        ns = {"__name__": "__main__"}
        compiled = compile(user_code, "main.py", "exec")
        exec(compiled, ns)
        if func_test_code:
            compiled_test = compile(func_test_code, "grader_test.py", "exec")
            exec(compiled_test, ns)
    except Exception:
        tb = traceback.format_exc()
        # Keep traceback clean and centered on main.py
        lines = tb.splitlines()
        cleaned = []
        skip_harness = False
        for ln in lines:
            if 'File "<exec>"' in ln or '_pybuddy_exec' in ln:
                skip_harness = True
                continue
            if skip_harness and ln.startswith('    '):
                skip_harness = False
                continue
            skip_harness = False
            cleaned.append(ln)
        error_text = "\\n".join(cleaned)
    finally:
        sys.stdin, sys.stdout, sys.stderr = old_stdin, old_stdout, old_stderr

    file_content = None
    file_exists = False
    if read_output_file:
        target = os.path.join('/work', read_output_file)
        if os.path.exists(target):
            file_exists = True
            with open(target, 'r', encoding='utf-8', errors='replace') as f:
                file_content = f.read()

    return json.dumps({
        "stdout": buf_out.getvalue(),
        "stderr": buf_err.getvalue(),
        "error": error_text,
        "fileExists": file_exists,
        "fileContent": file_content,
    })
`;

let harnessInstalled = false;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (req.type !== 'run') return;

  const startedAt = performance.now();
  try {
    const py = await getPyodide();

    const needed = (req.packages || []).filter((pkg) => !loadedPackages.has(pkg));
    if (needed.length > 0) {
      self.postMessage({ type: 'status', status: 'loading-packages', packages: needed });
      await py.loadPackage(needed);
      for (const pkg of needed) loadedPackages.add(pkg);
      self.postMessage({ type: 'status', status: 'ready' });
    }

    if (!harnessInstalled) {
      await py.runPythonAsync(RUNNER_HARNESS);
      harnessInstalled = true;
    }

    cleanDirectory(py, '/work');
    for (const [filename, content] of Object.entries(req.files || {})) {
      const fullPath = `/work/${filename}`;
      const dir = fullPath.slice(0, fullPath.lastIndexOf('/'));
      if (dir && dir !== '/work') {
        py.FS.mkdirTree(dir);
      }
      py.FS.writeFile(fullPath, content, { encoding: 'utf8' });
    }

    py.globals.set('_pb_code', req.code);
    py.globals.set('_pb_stdin', req.stdin || '');
    py.globals.set('_pb_func_test', req.functionTestCode || '');
    py.globals.set('_pb_out_file', req.readOutputFile || '');

    const rawJson = (await py.runPythonAsync(
      '_pybuddy_exec(_pb_code, _pb_stdin, _pb_func_test, _pb_out_file)'
    )) as string;

    const parsed = JSON.parse(rawJson) as {
      stdout: string;
      stderr: string;
      error: string | null;
      fileExists: boolean;
      fileContent: string | null;
    };

    self.postMessage({
      type: 'result',
      id: req.id,
      ok: true,
      ...parsed,
      executionMs: Math.round(performance.now() - startedAt),
    });
  } catch (err) {
    self.postMessage({
      type: 'result',
      id: req.id,
      ok: false,
      stdout: '',
      stderr: '',
      error: err instanceof Error ? err.message : String(err),
      fileExists: false,
      fileContent: null,
      executionMs: Math.round(performance.now() - startedAt),
    });
  }
};
