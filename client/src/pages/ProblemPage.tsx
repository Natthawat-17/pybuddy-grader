import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  FileSpreadsheet,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  ProblemDetail,
  ProblemSummary,
  SubmissionStatus,
  TestCaseResult,
} from '../types';
import { MarkdownLite } from '../components/MarkdownLite';
import { CodeEditor } from '../components/CodeEditor';
import { TestResultsPanel } from '../components/TestResultsPanel';
import { pyodideRunner, type PyodideEngineStatus } from '../utils/pyodideRunner';
import { compareOutputs } from '../utils/diff';
import { translatePythonError } from '../utils/errorTranslator';
import { translateCppError } from '../utils/cppErrorTranslator';
import { getTrackMeta } from '../utils/tracks';

type ConsoleTab = 'results' | 'playground';

export function ProblemPage() {
  const { id } = useParams<{ id: string }>();

  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [allProblems, setAllProblems] = useState<ProblemSummary[]>([]);
  const [code, setCode] = useState('');
  const [isSolved, setIsSolved] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Hints & solution
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  // Sample file preview tab
  const [activeFileTab, setActiveFileTab] = useState<string>('');
  const [copiedFile, setCopiedFile] = useState(false);

  // Fixed bottom console tab (never resizes the editor!)
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('results');

  // Custom run state
  const [customInput, setCustomInput] = useState('');
  const [customOutput, setCustomOutput] = useState<{
    stdout: string;
    errorRaw?: string;
    friendly?: ReturnType<typeof translatePythonError>;
    executionMs: number;
  } | null>(null);

  // Grader submission state
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<TestCaseResult[]>([]);
  const [savedScore, setSavedScore] = useState<number | null>(null);
  const [engineStatus, setEngineStatus] = useState<PyodideEngineStatus>('idle');
  const [loadingPkgs, setLoadingPkgs] = useState<string[]>([]);

  useEffect(() => {
    return pyodideRunner.onStatusChange((status, detail) => {
      setEngineStatus(status);
      if (detail) setLoadingPkgs(detail);
    });
  }, []);

  useEffect(() => {
    api
      .getProblems()
      .then((res) => setAllProblems(res.problems))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    setResults([]);
    setCustomOutput(null);
    setRevealedHints(0);
    setShowSolution(false);
    setSavedScore(null);
    setConsoleTab('results');

    api
      .getProblem(id)
      .then((res) => {
        if (!active) return;
        const p = res.problem;
        setProblem(p);
        const draftKey = `pybuddy_draft_${p.id}`;
        const localDraft = localStorage.getItem(draftKey);
        setCode(res.studentState.latestCode ?? localDraft ?? p.starterCode);
        setIsSolved(res.studentState.isSolved);
        setBestScore(res.studentState.bestScore);

        const firstFile = Object.keys(p.sampleFiles)[0] ?? '';
        setActiveFileTab(firstFile);

        const firstVisible = p.testCases.find((tc) => !tc.hidden);
        setCustomInput(firstVisible?.stdin ?? '');
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'ไม่พบโจทย์ข้อนี้');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (problem) {
      localStorage.setItem(`pybuddy_draft_${problem.id}`, val);
    }
  };

  const handleReset = () => {
    if (!problem) return;
    if (window.confirm('ต้องการรีเซ็ตโค้ดกลับเป็นโครงเริ่มต้นใช่ไหม?')) {
      handleCodeChange(problem.starterCode);
    }
  };

  const handleCustomRun = async () => {
    if (!problem) return;
    setConsoleTab('playground');
    setRunning(true);
    try {
      const firstTc = problem.testCases[0];
      const filesToMount =
        Object.keys(problem.sampleFiles).length > 0
          ? problem.sampleFiles
          : (firstTc?.files ?? {});

      if (problem.language === 'cpp') {
        const res = await api.runCpp(code, [
          {
            id: 'custom',
            stdin: customInput,
            files: filesToMount,
            readOutputFile: firstTc?.expectedFile?.name,
          },
        ]);

        if (!res.compiled) {
          const errMsg = res.compileError || 'Compile Error';
          setCustomOutput({
            stdout: '',
            errorRaw: errMsg,
            friendly: translateCppError(errMsg),
            executionMs: res.compileMs ?? 0,
          });
          return;
        }

        const out = res.results[0];
        if (out?.error) {
          setCustomOutput({
            stdout: out.stdout,
            errorRaw: out.error,
            friendly: translateCppError(out.error),
            executionMs: out.executionMs,
          });
        } else {
          let displayOut = out?.stdout ?? '';
          if (firstTc?.expectedFile?.name) {
            displayOut +=
              (displayOut ? '\n\n' : '') +
              (out?.fileExists
                ? `--- เนื้อหาไฟล์ ${firstTc.expectedFile.name} ---\n${out.fileContent ?? ''}`
                : `(ยังไม่พบไฟล์ ${firstTc.expectedFile.name} ที่ถูกสร้างขึ้น)`);
          }
          setCustomOutput({
            stdout: displayOut || '(โปรแกรมทำงานจบโดยไม่มีข้อความพิมพ์ออกมา)',
            executionMs: out?.executionMs ?? 0,
          });
        }
        return;
      }

      const out = await pyodideRunner.run({
        code,
        stdin: customInput,
        files: filesToMount,
        packages: problem.packages,
        functionTestCode: problem.mode === 'function' ? firstTc?.functionTestCode : undefined,
        readOutputFile: firstTc?.expectedFile?.name,
        timeoutMs: 5000,
      });

      if (out.error) {
        setCustomOutput({
          stdout: out.stdout,
          errorRaw: out.error,
          friendly: translatePythonError(out.error),
          executionMs: out.executionMs,
        });
      } else {
        let displayOut = out.stdout;
        if (firstTc?.expectedFile?.name) {
          displayOut +=
            (displayOut ? '\n\n' : '') +
            (out.fileExists
              ? `--- เนื้อหาไฟล์ ${firstTc.expectedFile.name} ---\n${out.fileContent ?? ''}`
              : `(ยังไม่พบไฟล์ ${firstTc.expectedFile.name} ที่ถูกสร้างขึ้น)`);
        }
        setCustomOutput({
          stdout: displayOut || '(โปรแกรมทำงานจบโดยไม่มีข้อความพิมพ์ออกมา)',
          executionMs: out.executionMs,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการรันโค้ด';
      setCustomOutput({
        stdout: '',
        errorRaw: msg,
        friendly:
          problem.language === 'cpp' ? translateCppError(msg) : translatePythonError(msg),
        executionMs: 0,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem) return;
    setConsoleTab('results');
    setSubmitting(true);

    const caseResults: TestCaseResult[] = [];
    let totalMs = 0;

    try {
      if (problem.language === 'cpp') {
        const res = await api.runCpp(
          code,
          problem.testCases.map((tc) => ({
            id: tc.id,
            stdin: tc.stdin ?? '',
            files: tc.files ?? problem.sampleFiles ?? {},
            readOutputFile: tc.expectedFile?.name,
          }))
        );

        if (!res.compiled) {
          const errMsg = res.compileError || 'Compile Error';
          const friendly = translateCppError(errMsg);
          for (const tc of problem.testCases) {
            caseResults.push({
              testCaseId: tc.id,
              label: tc.label,
              hidden: Boolean(tc.hidden),
              passed: false,
              status: 'RE',
              stdin: tc.stdin,
              expected: tc.expectedFile ? tc.expectedFile.content : (tc.expectedStdout ?? ''),
              actual: '',
              targetFileName: tc.expectedFile?.name,
              errorRaw: errMsg,
              friendlyError: friendly,
              executionMs: res.compileMs ?? 0,
            });
          }
        } else {
          for (let i = 0; i < problem.testCases.length; i++) {
            const tc = problem.testCases[i];
            const out = res.results[i];
            totalMs += out?.executionMs ?? 0;

            if (out?.timedOut) {
              caseResults.push({
                testCaseId: tc.id,
                label: tc.label,
                hidden: Boolean(tc.hidden),
                passed: false,
                status: 'TLE',
                stdin: tc.stdin,
                expected: tc.expectedFile ? tc.expectedFile.content : (tc.expectedStdout ?? ''),
                actual: '',
                targetFileName: tc.expectedFile?.name,
                errorRaw: out.error ?? 'TIMEOUT_EXCEEDED',
                friendlyError: translateCppError('TIMEOUT_EXCEEDED'),
                executionMs: out.executionMs,
              });
              continue;
            }

            if (out?.error) {
              caseResults.push({
                testCaseId: tc.id,
                label: tc.label,
                hidden: Boolean(tc.hidden),
                passed: false,
                status: 'RE',
                stdin: tc.stdin,
                expected: tc.expectedFile ? tc.expectedFile.content : (tc.expectedStdout ?? ''),
                actual: out.stdout,
                targetFileName: tc.expectedFile?.name,
                errorRaw: out.error,
                friendlyError: translateCppError(out.error),
                executionMs: out.executionMs,
              });
              continue;
            }

            if (tc.expectedFile) {
              const actualFileText = out?.fileExists ? (out.fileContent ?? '') : '';
              const passed =
                Boolean(out?.fileExists) &&
                compareOutputs(tc.expectedFile.content, actualFileText, tc.numericTolerance);

              caseResults.push({
                testCaseId: tc.id,
                label: tc.label,
                hidden: Boolean(tc.hidden),
                passed,
                status: passed ? 'AC' : 'WA',
                stdin: tc.stdin,
                expected: tc.expectedFile.content,
                actual: out?.fileExists
                  ? actualFileText
                  : `(ไม่พบไฟล์ ${tc.expectedFile.name})`,
                targetFileName: tc.expectedFile.name,
                executionMs: out?.executionMs ?? 0,
              });
            } else {
              const expected = tc.expectedStdout ?? '';
              const actual = out?.stdout ?? '';
              const passed = compareOutputs(expected, actual, tc.numericTolerance);
              caseResults.push({
                testCaseId: tc.id,
                label: tc.label,
                hidden: Boolean(tc.hidden),
                passed,
                status: passed ? 'AC' : 'WA',
                stdin: tc.stdin,
                expected,
                actual,
                executionMs: out?.executionMs ?? 0,
              });
            }
          }
        }
      } else {
        for (const tc of problem.testCases) {
          const filesToMount = tc.files ?? problem.sampleFiles ?? {};
          const out = await pyodideRunner.run({
            code,
            stdin: tc.stdin ?? '',
            files: filesToMount,
            packages: problem.packages,
            functionTestCode: tc.functionTestCode,
            readOutputFile: tc.expectedFile?.name,
            timeoutMs: 5000,
          });
          totalMs += out.executionMs;

          if (out.timedOut) {
            caseResults.push({
              testCaseId: tc.id,
              label: tc.label,
              hidden: Boolean(tc.hidden),
              passed: false,
              status: 'TLE',
              stdin: tc.stdin,
              expected: tc.expectedFile ? tc.expectedFile.content : (tc.expectedStdout ?? ''),
              actual: '',
              targetFileName: tc.expectedFile?.name,
              errorRaw: out.error ?? 'TIMEOUT_EXCEEDED',
              friendlyError: translatePythonError('TIMEOUT_EXCEEDED'),
              executionMs: out.executionMs,
            });
            continue;
          }

          if (out.error) {
            caseResults.push({
              testCaseId: tc.id,
              label: tc.label,
              hidden: Boolean(tc.hidden),
              passed: false,
              status: 'RE',
              stdin: tc.stdin,
              expected: tc.expectedFile ? tc.expectedFile.content : (tc.expectedStdout ?? ''),
              actual: out.stdout,
              targetFileName: tc.expectedFile?.name,
              errorRaw: out.error,
              friendlyError: translatePythonError(out.error),
              executionMs: out.executionMs,
            });
            continue;
          }

          if (tc.expectedFile) {
            const actualFileText = out.fileExists ? (out.fileContent ?? '') : '';
            const passed =
              out.fileExists &&
              compareOutputs(tc.expectedFile.content, actualFileText, tc.numericTolerance);

            caseResults.push({
              testCaseId: tc.id,
              label: tc.label,
              hidden: Boolean(tc.hidden),
              passed,
              status: passed ? 'AC' : 'WA',
              stdin: tc.stdin,
              expected: tc.expectedFile.content,
              actual: out.fileExists
                ? actualFileText
                : `(ไม่พบไฟล์ ${tc.expectedFile.name} — เช็กว่าได้เปิดไฟล์โหมด "w" ด้วยชื่อนี้หรือไม่)`,
              targetFileName: tc.expectedFile.name,
              executionMs: out.executionMs,
            });
          } else {
            const expected = tc.expectedStdout ?? '';
            const passed = compareOutputs(expected, out.stdout, tc.numericTolerance);
            caseResults.push({
              testCaseId: tc.id,
              label: tc.label,
              hidden: Boolean(tc.hidden),
              passed,
              status: passed ? 'AC' : 'WA',
              stdin: tc.stdin,
              expected,
              actual: out.stdout,
              executionMs: out.executionMs,
            });
          }
        }
      }

      setResults(caseResults);

      const passedCount = caseResults.filter((r) => r.passed).length;
      const totalCount = caseResults.length;
      let overallStatus: SubmissionStatus = 'AC';
      if (passedCount < totalCount) {
        const firstFail = caseResults.find((r) => !r.passed);
        overallStatus = firstFail?.status ?? 'WA';
      }

      const firstError = caseResults.find((r) => r.errorRaw)?.errorRaw ?? null;

      try {
        const res = await api.submitResult({
          problemId: problem.id,
          code,
          status: overallStatus,
          passedCount,
          totalCount,
          usedHintLevel: showSolution ? 4 : revealedHints,
          errorMessage: firstError,
          executionMs: totalMs,
        });
        setSavedScore(res.submission.score);
        if (res.submission.score > bestScore) setBestScore(res.submission.score);
        if (overallStatus === 'AC') setIsSolved(true);
      } catch (saveErr) {
        console.error('Failed to save submission:', saveErr);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
        กำลังโหลดโจทย์...
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 text-center">
        <p className="text-sm text-rose-600 dark:text-rose-400">{error || 'ไม่พบโจทย์'}</p>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับหน้าโจทย์ทั้งหมด
        </Link>
      </div>
    );
  }

  const sameTrackProblems = allProblems.filter(
    (p) => (p.track || 'eng-python') === (problem.track || 'eng-python')
  );
  const currentIdx = sameTrackProblems.findIndex((p) => p.id === problem.id);
  const prevProblem = currentIdx > 0 ? sameTrackProblems[currentIdx - 1] : null;
  const nextProblem =
    currentIdx >= 0 && currentIdx < sameTrackProblems.length - 1
      ? sameTrackProblems[currentIdx + 1]
      : null;
  const trackMeta = getTrackMeta(problem.track);

  const sampleFileNames = Object.keys(problem.sampleFiles);
  const passedCount = results.filter((r) => r.passed).length;

  return (
    <div className="flex flex-col lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden">
      {/* FIXED SUB-HEADER BAR (single line, never wraps) */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <Link
            to="/dashboard"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            โจทย์ทั้งหมด
          </Link>
          <span
            className={`hidden shrink-0 rounded-lg px-2.5 py-1 font-semibold md:inline-block ${trackMeta.badgeClass}`}
          >
            {trackMeta.shortLabel}
          </span>
          <span className="hidden shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 sm:inline-block dark:bg-slate-800 dark:text-slate-300">
            {problem.category}
          </span>
          <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
            #{problem.orderIndex} {problem.title}
          </span>
          {problem.packages.length > 0 && (
            <span className="hidden shrink-0 items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-700 md:inline-flex dark:bg-sky-500/20 dark:text-sky-300">
              <Sparkles className="h-3 w-3" />
              {problem.packages.join(', ')}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs">
          {prevProblem && (
            <Link
              to={`/problem/${prevProblem.id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ข้อก่อนหน้า</span>
            </Link>
          )}
          {nextProblem && (
            <Link
              to={`/problem/${nextProblem.id}`}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              <span className="hidden sm:inline">ข้อถัดไป</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* LOCKED SPLIT-PANE WORKSPACE */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* LEFT PANE: Independently scrollable Problem Statement + Files + Hints */}
        <aside className="flex-none border-b border-slate-200 bg-slate-50/70 lg:h-full lg:w-[43%] lg:overflow-y-auto lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4 p-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                    ข้อที่ {problem.orderIndex} • {problem.points} คะแนน
                  </span>
                  <h1 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                    {problem.title}
                  </h1>
                </div>
                {isSolved && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    ผ่านแล้ว ({bestScore}/{problem.points})
                  </span>
                )}
              </div>

              {problem.sourceNote && (
                <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                  แหล่งแนวโจทย์: {problem.sourceNote}
                </p>
              )}

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <MarkdownLite text={problem.description} />
              </div>
            </div>

            {/* Sample Data Files Viewer */}
            {sampleFileNames.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-sky-200 bg-white dark:border-sky-900/70 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-4 py-2.5 dark:border-sky-900/60 dark:bg-sky-950/40">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-sky-900 dark:text-sky-200">
                    <FileSpreadsheet className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    ไฟล์ข้อมูลจำลองในโจทย์นี้
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(problem.sampleFiles[activeFileTab] ?? '');
                      setCopiedFile(true);
                      setTimeout(() => setCopiedFile(false), 1500);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedFile ? 'คัดลอกแล้ว' : 'คัดลอก'}
                  </button>
                </div>
                <div className="flex gap-1 border-b border-slate-100 bg-slate-50 px-3 pt-2 dark:border-slate-800 dark:bg-slate-950">
                  {sampleFileNames.map((fname) => (
                    <button
                      key={fname}
                      onClick={() => setActiveFileTab(fname)}
                      className={`rounded-t-lg px-3 py-1.5 font-mono text-xs font-semibold ${
                        activeFileTab === fname
                          ? 'border border-b-0 border-slate-200 bg-white text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-300'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {fname}
                    </button>
                  ))}
                </div>
                <pre className="max-h-52 overflow-auto p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {problem.sampleFiles[activeFileTab]}
                </pre>
              </div>
            )}

            {/* Progressive Hints & Solution */}
            <div className="rounded-2xl border border-amber-200/80 bg-white p-4 dark:border-amber-900/60 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                  <Lightbulb className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                  ตัวช่วยและคำใบ้ทีละขั้น
                </h2>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  เปิดแล้ว {revealedHints} / {problem.hints.length} ขั้น
                </span>
              </div>

              {revealedHints > 0 && (
                <div className="mt-3 space-y-2">
                  {problem.hints.slice(0, revealedHints).map((hint, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-amber-100 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100"
                    >
                      <span className="font-bold text-amber-800 dark:text-amber-300">
                        คำใบ้ที่ {idx + 1}:{' '}
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {revealedHints < problem.hints.length && (
                  <button
                    onClick={() => setRevealedHints((h) => h + 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 dark:bg-amber-900/50 dark:text-amber-200 dark:hover:bg-amber-900/80"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    ขอคำใบ้ที่ {revealedHints + 1}
                  </button>
                )}

                {!showSolution ? (
                  <button
                    onClick={() => {
                      if (
                        revealedHints >= problem.hints.length ||
                        window.confirm('ยังไม่ได้เปิดคำใบ้ครบเลย ต้องการดูเฉลยโค้ดเลยใช่ไหม?')
                      ) {
                        setShowSolution(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    ดูเฉลยโค้ด
                  </button>
                ) : (
                  <button
                    onClick={() => setShowSolution(false)}
                    className="text-xs font-medium text-slate-500 hover:underline dark:text-slate-400"
                  >
                    ซ่อนเฉลย
                  </button>
                )}
              </div>

              {showSolution && (
                <div className="mt-3">
                  <p className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    ตัวอย่างโค้ดเฉลย:
                  </p>
                  <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3.5 font-mono text-xs leading-relaxed text-emerald-200 dark:bg-slate-950">
                    {problem.solutionCode}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT PANE: Fixed Top Code Editor + Fixed Bottom Tabbed Console */}
        <section className="flex min-h-0 flex-1 flex-col bg-slate-900 lg:h-full lg:overflow-hidden">
          {/* Fixed Single-Row Editor Toolbar (NEVER wraps) */}
          <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-4 text-xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="shrink-0 font-mono font-semibold text-slate-200">
                {problem.language === 'cpp' ? 'main.cpp' : 'main.py'}
              </span>
              <span className="truncate text-[11px]">
                {problem.language === 'cpp' ? (
                  <span className="text-sky-400">● C++17 (g++)</span>
                ) : engineStatus === 'loading-pyodide' ? (
                  <span className="inline-flex items-center gap-1 text-indigo-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    กำลังเตรียม Python...
                  </span>
                ) : engineStatus === 'loading-packages' ? (
                  <span className="inline-flex items-center gap-1 text-sky-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    กำลังโหลด {loadingPkgs.join(', ')}...
                  </span>
                ) : engineStatus === 'ready' ? (
                  <span className="text-emerald-400">● พร้อมรัน</span>
                ) : (
                  <span className="text-slate-400">● Python 3</span>
                )}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleReset}
                title="รีเซ็ตโค้ดเริ่มต้น"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">รีเซ็ต</span>
              </button>
              <button
                onClick={handleCustomRun}
                disabled={running || submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-1.5 font-semibold text-white hover:bg-slate-600 disabled:opacity-50"
              >
                {running ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                ลองรัน
              </button>
              <button
                onClick={handleSubmit}
                disabled={running || submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                ส่งตรวจคำตอบ
              </button>
            </div>
          </div>

          {/* Code Editor Area (LOCKED height: never shifts when results change) */}
          <div className="h-[340px] min-h-0 lg:h-auto lg:flex-[1.15]">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              language={problem.language || 'python'}
            />
          </div>

          {/* Fixed Bottom Console Area (Tabbed: Test Results / Playground) */}
          <div className="flex h-[340px] shrink-0 flex-col border-t-2 border-slate-700 bg-slate-50 lg:h-[44%] lg:min-h-[240px] dark:border-slate-800 dark:bg-slate-950">
            {/* Console Tabs Header */}
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-full items-center gap-1">
                <button
                  onClick={() => setConsoleTab('results')}
                  className={`inline-flex h-full items-center gap-1.5 border-b-2 px-3 font-semibold transition-colors ${
                    consoleTab === 'results'
                      ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  ผลการตรวจ
                  {results.length > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        passedCount === results.length
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                      }`}
                    >
                      {passedCount}/{results.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setConsoleTab('playground')}
                  className={`inline-flex h-full items-center gap-1.5 border-b-2 px-3 font-semibold transition-colors ${
                    consoleTab === 'playground'
                      ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  ทดลองรัน (Custom Input)
                </button>
              </div>

              {(running || submitting) && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {submitting ? 'กำลังตรวจทุก Test Case...' : 'กำลังรันโค้ด...'}
                </span>
              )}
            </div>

            {/* Scrollable Console Body (isolated scroll, zero page movement) */}
            <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
              {consoleTab === 'results' ? (
                results.length > 0 ? (
                  <TestResultsPanel
                    results={results}
                    points={problem.points}
                    savedScore={savedScore}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-400 dark:text-slate-500">
                    <ClipboardCheck className="mb-2 h-7 w-7 text-slate-300 dark:text-slate-700" />
                    <p className="font-medium text-slate-500 dark:text-slate-400">
                      ยังไม่ได้ส่งตรวจคำตอบในรอบนี้
                    </p>
                    <p className="mt-0.5">
                      เขียนโค้ดด้านบนแล้วกดปุ่ม{' '}
                      <strong className="text-indigo-600 dark:text-indigo-400">ส่งตรวจคำตอบ</strong>{' '}
                      เพื่อตรวจครบทั้ง {problem.testCases.length} เคส
                    </p>
                  </div>
                )
              ) : (
                <div className="grid h-full gap-3 sm:grid-cols-2">
                  <div className="flex min-h-0 flex-col">
                    <label className="mb-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Input ที่ต้องการทดลองส่งเข้า input()
                    </label>
                    <textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="พิมพ์ข้อมูลแต่ละบรรทัด..."
                      className="min-h-[120px] flex-1 resize-none rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500"
                    />
                  </div>
                  <div className="flex min-h-0 flex-col">
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-600 dark:text-slate-300">
                        Output จากการลองรัน
                      </span>
                      {customOutput && (
                        <span className="font-mono text-slate-400">
                          {customOutput.executionMs} ms
                        </span>
                      )}
                    </div>
                    <div className="min-h-[120px] flex-1 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-slate-100 dark:border dark:border-slate-800">
                      {customOutput ? (
                        <div className="space-y-2">
                          {customOutput.friendly && (
                            <div className="rounded-lg border border-rose-400/40 bg-rose-950/60 p-2.5 font-sans text-xs text-rose-100">
                              <p className="font-bold text-rose-200">
                                💡 {customOutput.friendly.title}
                                {customOutput.friendly.lineNumber
                                  ? ` (บรรทัด ${customOutput.friendly.lineNumber})`
                                  : ''}
                              </p>
                              <p className="mt-1 text-[11px] text-rose-100/90">
                                {customOutput.friendly.tip}
                              </p>
                            </div>
                          )}
                          <pre className="whitespace-pre-wrap">
                            {customOutput.errorRaw ? customOutput.errorRaw : customOutput.stdout}
                          </pre>
                        </div>
                      ) : (
                        <span className="text-slate-500">
                          กดปุ่ม &quot;ลองรัน&quot; ด้านบนเพื่อดูผลลัพธ์ตรงนี้...
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
