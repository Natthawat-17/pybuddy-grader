import { AlertTriangle, CheckCircle2, Clock, FileCheck2, XCircle } from 'lucide-react';
import type { TestCaseResult } from '../types';
import { buildLineDiff } from '../utils/diff';

interface TestResultsPanelProps {
  results: TestCaseResult[];
  points: number;
  savedScore?: number | null;
}

export function TestResultsPanel({ results, points, savedScore }: TestResultsPanelProps) {
  if (results.length === 0) return null;

  const passedCount = results.filter((r) => r.passed).length;
  const allPassed = passedCount === results.length;

  return (
    <div className="space-y-3">
      {/* Summary banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
          allPassed
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200'
            : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {allPassed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          )}
          <div>
            <p className="text-sm font-bold">
              {allPassed
                ? 'เยี่ยมมาก! ผ่านครบทุก Test Case 🎉'
                : `ผ่าน ${passedCount} / ${results.length} เคส — ลองดูจุดที่ต่างด้านล่างนะ`}
            </p>
            <p className="text-xs opacity-80">
              บันทึกคะแนนลงระบบแล้ว:{' '}
              {savedScore ?? Math.round((passedCount / results.length) * points)} / {points} คะแนน
            </p>
          </div>
        </div>
      </div>

      {/* Individual Test Cases */}
      <div className="space-y-2.5">
        {results.map((r, idx) => {
          const diffRows =
            !r.passed && r.status === 'WA' && !r.hidden
              ? buildLineDiff(r.expected, r.actual)
              : [];

          return (
            <div
              key={r.testCaseId || idx}
              className={`overflow-hidden rounded-xl border ${
                r.passed
                  ? 'border-emerald-200 bg-white dark:border-emerald-800/60 dark:bg-slate-900'
                  : 'border-rose-200 bg-white dark:border-rose-800/60 dark:bg-slate-900'
              }`}
            >
              <div
                className={`flex items-center justify-between px-3.5 py-2 text-xs font-semibold ${
                  r.passed
                    ? 'bg-emerald-50/70 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'bg-rose-50/70 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {r.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : r.status === 'TLE' ? (
                    <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  )}
                  <span>
                    เคสที่ {idx + 1}: {r.label}
                  </span>
                  {r.targetFileName && (
                    <span className="inline-flex items-center gap-1 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <FileCheck2 className="h-3 w-3" />
                      ตรวจไฟล์ {r.targetFileName}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] opacity-75">
                  {r.passed ? 'PASS' : r.status} • {r.executionMs} ms
                </span>
              </div>

              {/* Friendly Thai Error Translator */}
              {!r.passed && r.friendlyError && (
                <div className="border-t border-rose-100 bg-rose-50/40 p-3.5 text-xs dark:border-rose-900/50 dark:bg-rose-950/20">
                  <p className="font-bold text-rose-900 dark:text-rose-300">
                    💡 {r.friendlyError.title}
                    {r.friendlyError.lineNumber
                      ? ` (บรรทัดที่ ${r.friendlyError.lineNumber})`
                      : ''}
                  </p>
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    {r.friendlyError.explanation}
                  </p>
                  <p className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 font-medium text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                    วิธีแก้เบื้องต้น: {r.friendlyError.tip}
                  </p>
                  {r.errorRaw && (
                    <details className="mt-2">
                      <summary className="cursor-pointer font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        ดูข้อความ Error ต้นฉบับจาก Python
                      </summary>
                      <pre className="mt-1.5 overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] text-rose-200 dark:bg-slate-950">
                        {r.errorRaw}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              {/* Visual Diff for Wrong Answer */}
              {!r.passed && r.status === 'WA' && (
                <div className="border-t border-slate-100 p-3 text-xs dark:border-slate-800">
                  {r.hidden ? (
                    <p className="text-slate-600 dark:text-slate-300">
                      เคสนี้เป็น <strong>เคสซ่อน (Hidden Test Case)</strong> — ลองเช็กเงื่อนไขขอบเขต
                      (เช่น ค่าว่าง, ตัวเลขทศนิยม, หรือเว้นวรรค) อีกครั้งนะ
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {r.stdin && (
                        <div>
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            Input ที่ส่งเข้า:
                          </span>
                          <pre className="mt-1 rounded-lg bg-slate-100 p-2 font-mono text-[11px] text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            {r.stdin.trimEnd()}
                          </pre>
                        </div>
                      )}
                      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                        <table className="w-full text-left font-mono text-[11px]">
                          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            <tr>
                              <th className="w-10 px-2 py-1.5">#</th>
                              <th className="px-2 py-1.5">ผลลัพธ์ที่ถูกต้อง (Expected)</th>
                              <th className="px-2 py-1.5">ผลลัพธ์จากโค้ดคุณ (Actual)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {diffRows.map((row) => (
                              <tr
                                key={row.lineNumber}
                                className={
                                  row.match
                                    ? 'bg-white dark:bg-slate-900'
                                    : 'bg-rose-50/80 dark:bg-rose-950/40'
                                }
                              >
                                <td className="px-2 py-1 text-slate-400 dark:text-slate-500">
                                  {row.lineNumber}
                                </td>
                                <td className="whitespace-pre-wrap px-2 py-1 text-emerald-800 dark:text-emerald-300">
                                  {row.expected || (
                                    <span className="italic text-slate-400">(ว่าง)</span>
                                  )}
                                </td>
                                <td
                                  className={`whitespace-pre-wrap px-2 py-1 ${
                                    row.match
                                      ? 'text-slate-700 dark:text-slate-300'
                                      : 'font-semibold text-rose-700 dark:text-rose-300'
                                  }`}
                                >
                                  {row.actual || (
                                    <span className="italic text-slate-400">(ว่าง)</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
