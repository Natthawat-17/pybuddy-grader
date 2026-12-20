import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { api } from '../api/client';
import type { ProblemSummary } from '../types';
import { MarkdownLite } from '../components/MarkdownLite';
import { KNOWN_TRACKS, getTrackMeta } from '../utils/tracks';

export function PrintSheetPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedTrack = searchParams.get('track') || 'eng-python';

  useEffect(() => {
    api
      .getProblems()
      .then((res) => setProblems(res.problems))
      .finally(() => setLoading(false));
  }, []);

  const filteredProblems = useMemo(() => {
    if (selectedTrack === 'ALL') return problems;
    return problems.filter((p) => (p.track || 'eng-python') === selectedTrack);
  }, [problems, selectedTrack]);

  const grouped = useMemo(() => {
    const map = new Map<string, ProblemSummary[]>();
    for (const p of filteredProblems) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return Array.from(map.entries());
  }, [filteredProblems]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
        กำลังจัดเตรียมชีทโจทย์...
      </div>
    );
  }

  const activeMeta =
    selectedTrack === 'ALL'
      ? { label: 'ชุดแบบฝึกหัดรวมทุกกรุป (Python + C++)', subtitle: 'รวมโจทย์ทุกสาขา' }
      : getTrackMeta(selectedTrack);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="no-print mb-6 space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              กลับ
            </Link>
            <div>
              <h1 className="text-sm font-bold text-slate-900 dark:text-white">
                ชีทโจทย์ฝึกหัด ({filteredProblems.length} ข้อ)
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                เลือกกรุปที่ต้องการแล้วกด Save as PDF เพื่อส่งให้เพื่อนอ่านหรือปริ้นท์ได้เลย
              </p>
            </div>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Printer className="h-4 w-4" />
            พิมพ์ / บันทึกเป็น PDF
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {KNOWN_TRACKS.map((tr) => (
            <button
              key={tr.id}
              onClick={() => setSearchParams({ track: tr.id })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedTrack === tr.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tr.label}
            </button>
          ))}
          <button
            onClick={() => setSearchParams({ track: 'ALL' })}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedTrack === 'ALL'
                ? 'bg-slate-900 text-white dark:bg-slate-600'
                : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            รวมทุกกรุป ({problems.length} ข้อ)
          </button>
        </div>
      </div>

      {/* Printable Document (stays clean paper-white for PDF/printing) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-xs dark:border-slate-700">
        <div className="border-b-2 border-slate-900 pb-4 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            {activeMeta.label} ({filteredProblems.length} ข้อ)
          </h1>
          <p className="mt-1 text-xs text-slate-600">{activeMeta.subtitle}</p>
        </div>

        <div className="mt-6 space-y-8">
          {grouped.map(([cat, list]) => (
            <section key={cat} className="space-y-4">
              <h2 className="border-b border-indigo-200 pb-1 text-base font-bold text-indigo-800">
                {cat}
              </h2>
              {list.map((p) => (
                <article
                  key={p.id}
                  className="print-break-avoid rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      ข้อที่ {p.orderIndex}. {p.title}
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      {p.language === 'cpp' ? 'C++17' : 'Python'} •{' '}
                      {p.difficulty === 'easy' ? 'ระดับง่าย' : 'ระดับปานกลาง'} • {p.points} คะแนน
                    </span>
                  </div>
                  <div className="mt-2">
                    <MarkdownLite text={p.description} />
                  </div>
                  {Object.keys(p.sampleFiles).length > 0 && (
                    <div className="mt-2 rounded-lg bg-slate-50 p-2.5">
                      {Object.entries(p.sampleFiles).map(([fname, content]) => (
                        <div key={fname}>
                          <p className="font-mono text-[11px] font-semibold text-slate-600">
                            ไฟล์ตัวอย่าง: {fname}
                          </p>
                          <pre className="mt-1 font-mono text-[11px] text-slate-700">
                            {content.trim()}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
