import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Clock,
  FileCode2,
  FileText,
  FolderOpen,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import type { AuthSession, ProblemSummary } from '../types';

interface DashboardPageProps {
  session: AuthSession;
}

const MODE_LABELS: Record<ProblemSummary['mode'], string> = {
  io: 'Standard I/O',
  function: 'Function',
  file: 'File I/O',
  data: 'NumPy / Pandas',
};

export function DashboardPage({ session }: DashboardPageProps) {
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterLanguage, setFilterLanguage] = useState<'python' | 'cpp' | 'ALL'>('python');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  useEffect(() => {
    let active = true;
    api
      .getProblems()
      .then((res) => {
        if (active) setProblems(res.problems);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'โหลดรายการโจทย์ไม่สำเร็จ');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const langProblems = useMemo(() => {
    if (filterLanguage === 'ALL') return problems;
    return problems.filter((p) => (p.language || 'python') === filterLanguage);
  }, [problems, filterLanguage]);

  const categories = useMemo(() => {
    const map = new Map<string, ProblemSummary[]>();
    for (const p of langProblems) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return Array.from(map.entries());
  }, [langProblems]);

  const langCounts = useMemo(() => {
    const py = problems.filter((p) => (p.language || 'python') === 'python');
    const cpp = problems.filter((p) => p.language === 'cpp');
    return {
      pyTotal: py.length,
      pySolved: py.filter((p) => p.progress.status === 'AC').length,
      cppTotal: cpp.length,
      cppSolved: cpp.filter((p) => p.progress.status === 'AC').length,
    };
  }, [problems]);

  const stats = useMemo(() => {
    const total = langProblems.length;
    const solved = langProblems.filter((p) => p.progress.status === 'AC').length;
    const score = langProblems.reduce((sum, p) => sum + p.progress.bestScore, 0);
    const maxScore = langProblems.reduce((sum, p) => sum + p.points, 0);
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, score, maxScore, pct };
  }, [langProblems]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
        กำลังโหลดชุดโจทย์ฝึกหัด...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-rose-600 dark:text-rose-400">
        {error}
      </div>
    );
  }

  const visibleCategories =
    filterCategory === 'ALL'
      ? categories
      : categories.filter(([cat]) => cat === filterCategory);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Welcome & Progress Hero */}
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 to-sky-600 p-6 text-white shadow-md dark:border-indigo-900/60 dark:from-indigo-900 dark:to-sky-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-100">ยินดีต้อนรับกลับมา</p>
            <h1 className="mt-0.5 text-2xl font-bold">สวัสดี, {session.displayName}! 👋</h1>
            <p className="mt-1 text-sm text-indigo-100">
              ค่อยๆ ฝึกไล่จากบทที่ 1 ไปจนถึง File I/O, NumPy และ Pandas — ติดตรงไหนกดขอคำใบ้ได้เลย
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/print"
              className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
            >
              <FileText className="h-4 w-4" />
              ชีทโจทย์รวม (PDF)
            </Link>
            <div className="rounded-xl bg-white/15 px-4 py-2 text-right backdrop-blur">
              <div className="flex items-center justify-end gap-1.5 text-xs text-indigo-100">
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                คะแนนสะสม
              </div>
              <p className="text-xl font-bold">
                {stats.score}{' '}
                <span className="text-sm font-normal opacity-80">/ {stats.maxScore}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-indigo-100">
            <span>
              ความคืบหน้าทั้งหมด: ผ่านแล้ว {stats.solved} จาก {stats.total} ข้อ
            </span>
            <span>{stats.pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-emerald-300 transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Language Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          onClick={() => {
            setFilterLanguage('python');
            setFilterCategory('ALL');
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            filterLanguage === 'python'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <span>🐍 Python</span>
          <span className="rounded-md bg-black/10 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">
            {langCounts.pySolved}/{langCounts.pyTotal}
          </span>
        </button>
        <button
          onClick={() => {
            setFilterLanguage('cpp');
            setFilterCategory('ALL');
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            filterLanguage === 'cpp'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <span>⚙️ C++ (C++17)</span>
          <span className="rounded-md bg-black/10 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10">
            {langCounts.cppSolved}/{langCounts.cppTotal}
          </span>
        </button>
        <button
          onClick={() => {
            setFilterLanguage('ALL');
            setFilterCategory('ALL');
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
            filterLanguage === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-slate-700'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
          }`}
        >
          รวมทุกภาษา ({problems.length})
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilterCategory('ALL')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            filterCategory === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          ทั้งหมด ({langProblems.length})
        </button>
        {categories.map(([cat, list]) => {
          const solvedInCat = list.filter((p) => p.progress.status === 'AC').length;
          return (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filterCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {cat} ({solvedInCat}/{list.length})
            </button>
          );
        })}
      </div>

      {/* Problem List by Module */}
      <div className="space-y-6">
        {visibleCategories.map(([cat, list]) => {
          const solvedInCat = list.filter((p) => p.progress.status === 'AC').length;
          return (
            <section key={cat} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
                  <FolderOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  {cat}
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  ผ่านแล้ว {solvedInCat} / {list.length} ข้อ
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => {
                  const isSolved = p.progress.status === 'AC';
                  const isAttempted = p.progress.status === 'ATTEMPTED';
                  return (
                    <Link
                      key={p.id}
                      to={`/problem/${p.id}`}
                      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-colors dark:bg-slate-900 ${
                        isSolved
                          ? 'border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/20 dark:border-emerald-800/70 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/30'
                          : isAttempted
                            ? 'border-amber-200 hover:border-amber-400 hover:bg-amber-50/20 dark:border-amber-800/70 dark:hover:border-amber-600 dark:hover:bg-amber-950/30'
                            : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/20 dark:border-slate-800 dark:hover:border-indigo-500 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                              #{String(p.orderIndex).padStart(2, '0')}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                p.language === 'cpp'
                                  ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                                  : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                              }`}
                            >
                              {p.language === 'cpp' ? 'C++' : 'Python'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                p.difficulty === 'easy'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                              }`}
                            >
                              {p.difficulty === 'easy' ? 'ง่าย' : 'ปานกลาง'}
                            </span>
                            {isSolved ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
                            ) : isAttempted ? (
                              <Clock className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-300 dark:text-slate-700" />
                            )}
                          </div>
                        </div>

                        <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                          {p.title}
                        </h3>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          {p.packages.length > 0 ? (
                            <Sparkles className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                          ) : (
                            <FileCode2 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                          )}
                          {p.packages.length > 0 ? p.packages.join(', ') : MODE_LABELS[p.mode]}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {p.progress.bestScore}/{p.points} คะแนน
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
