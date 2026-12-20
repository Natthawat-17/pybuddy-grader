import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  FileSpreadsheet,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetail, ProblemLanguage, ProblemMode, TestCase } from '../types';
import { KNOWN_TRACKS, getTrackMeta } from '../utils/tracks';

interface AdminProblemsManagerProps {
  adminToken: string;
  onChanged: () => void;
}

const DEFAULT_CATEGORIES = [
  '1. Basics & I/O',
  '2. Conditions (if/else)',
  '3. Loops (for/while)',
  '4. Strings & Lists',
  '5. Dictionary & Set',
  '6. Functions',
  '7. File I/O',
  '8. NumPy & Pandas',
  '9. แนวข้อสอบเพิ่มเติม',
  'C++ 1. Basics & I/O',
  'C++ 2. Conditions & Loops',
  'C++ 3. Arrays, Vectors & Strings',
  'C++ 4. Functions & STL',
  'C++ 5. File I/O (fstream)',
  'RAI 1. Variable, Operator & Selection',
  'RAI 2. Repetition, Array & Errors',
  'RAI 3. Function II (Ref & Overload)',
  'RAI 4. Function III (Recursion)',
  'RAI 5. Pointer',
  'RAI 6. Dynamic Memory Allocation',
];

const CPP_STARTER_TEMPLATE = `#include <iostream>
using namespace std;

int main() {
    // เขียนโค้ด C++ ของคุณที่นี่
    return 0;
}
`;

const PY_STARTER_TEMPLATE = '# เขียนโค้ด Python ของคุณที่นี่\n';

interface EditableFile {
  name: string;
  content: string;
}

interface EditableTestCase {
  id: string;
  label: string;
  hidden: boolean;
  stdin: string;
  functionTestCode: string;
  checkType: 'stdout' | 'file';
  expectedStdout: string;
  expectedFileName: string;
  expectedFileContent: string;
}

function createEmptyTestCase(idx: number): EditableTestCase {
  return {
    id: `tc${idx}`,
    label: `ตัวอย่างที่ ${idx}`,
    hidden: false,
    stdin: '',
    functionTestCode: '',
    checkType: 'stdout',
    expectedStdout: '',
    expectedFileName: '',
    expectedFileContent: '',
  };
}

function problemToFormState(p?: ProblemDetail, nextOrder = 26) {
  if (!p) {
    return {
      id: '',
      orderIndex: nextOrder,
      language: 'python' as ProblemLanguage,
      track: 'eng-python',
      category: '9. แนวข้อสอบเพิ่มเติม',
      title: '',
      difficulty: 'easy' as 'easy' | 'medium',
      mode: 'io' as ProblemMode,
      packages: [] as string[],
      points: 10,
      sourceNote: 'เพิ่มโดย Admin',
      description: '',
      starterCode: PY_STARTER_TEMPLATE,
      solutionCode: '',
      hints: ['', '', ''],
      sampleFiles: [] as EditableFile[],
      testCases: [createEmptyTestCase(1)],
    };
  }

  const hints = [...(p.hints || [])];
  while (hints.length < 3) hints.push('');

  const sampleFiles: EditableFile[] = Object.entries(p.sampleFiles || {}).map(
    ([name, content]) => ({ name, content })
  );

  const testCases: EditableTestCase[] = (p.testCases || []).map((tc, idx) => ({
    id: tc.id || `tc${idx + 1}`,
    label: tc.label || `เคสที่ ${idx + 1}`,
    hidden: Boolean(tc.hidden),
    stdin: tc.stdin ?? '',
    functionTestCode: tc.functionTestCode ?? '',
    checkType: tc.expectedFile ? 'file' : 'stdout',
    expectedStdout: tc.expectedStdout ?? '',
    expectedFileName: tc.expectedFile?.name ?? '',
    expectedFileContent: tc.expectedFile?.content ?? '',
  }));

  return {
    id: p.id,
    orderIndex: p.orderIndex,
    language: (p.language || 'python') as ProblemLanguage,
    track: p.track || (p.language === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
    category: p.category,
    title: p.title,
    difficulty: p.difficulty,
    mode: p.mode,
    packages: p.packages || [],
    points: p.points,
    sourceNote: p.sourceNote || '',
    description: p.description,
    starterCode: p.starterCode || '',
    solutionCode: p.solutionCode || '',
    hints,
    sampleFiles,
    testCases: testCases.length > 0 ? testCases : [createEmptyTestCase(1)],
  };
}

export function AdminProblemsManager({
  adminToken,
  onChanged,
}: AdminProblemsManagerProps) {
  const [problems, setProblems] = useState<ProblemDetail[]>([]);
  const [filterTrack, setFilterTrack] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal editor state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [form, setForm] = useState(() => problemToFormState(undefined, 26));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // JSON import modal
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const fetchProblems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminProblems(adminToken);
      setProblems(res.problems);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'โหลดรายการโจทย์ไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  const openCreateModal = () => {
    const nextOrder =
      problems.length > 0 ? Math.max(...problems.map((p) => p.orderIndex)) + 1 : 1;
    setIsEditingExisting(false);
    setForm(problemToFormState(undefined, nextOrder));
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditModal = (p: ProblemDetail) => {
    setIsEditingExisting(true);
    setForm(problemToFormState(p));
    setFormError(null);
    setIsEditorOpen(true);
  };

  const handleTogglePackage = (pkg: string) => {
    setForm((prev) => {
      const exists = prev.packages.includes(pkg);
      return {
        ...prev,
        packages: exists
          ? prev.packages.filter((x) => x !== pkg)
          : [...prev.packages, pkg],
      };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.title.trim() || !form.category.trim() || !form.description.trim()) {
      setFormError('กรุณากรอก ชื่อโจทย์, หมวดหมู่ และคำอธิบายโจทย์ให้ครบ');
      return;
    }

    const sampleFilesObj: Record<string, string> = {};
    for (const f of form.sampleFiles) {
      const name = f.name.trim();
      if (name) sampleFilesObj[name] = f.content;
    }

    const builtTestCases: TestCase[] = form.testCases.map((tc, idx) => {
      const base: TestCase = {
        id: tc.id.trim() || `tc${idx + 1}`,
        label: tc.label.trim() || `เคสที่ ${idx + 1}`,
        hidden: tc.hidden || undefined,
      };
      if (form.mode === 'function') {
        base.functionTestCode = tc.functionTestCode;
      } else if (tc.stdin) {
        base.stdin = tc.stdin.endsWith('\n') ? tc.stdin : `${tc.stdin}\n`;
      }

      if (Object.keys(sampleFilesObj).length > 0) {
        base.files = { ...sampleFilesObj };
      }

      if (tc.checkType === 'file' && tc.expectedFileName.trim()) {
        base.expectedFile = {
          name: tc.expectedFileName.trim(),
          content: tc.expectedFileContent,
        };
      } else {
        base.expectedStdout = tc.expectedStdout;
      }
      return base;
    });

    if (builtTestCases.length === 0) {
      setFormError('กรุณาเพิ่มอย่างน้อย 1 Test Case');
      return;
    }

    setSaving(true);
    try {
      await api.saveAdminProblem(adminToken, {
        id: form.id.trim() || undefined,
        orderIndex: Number(form.orderIndex) || 99,
        language: form.language,
        track: form.track.trim() || (form.language === 'cpp' ? 'rai-cmu-cpp' : 'eng-python'),
        category: form.category.trim(),
        title: form.title.trim(),
        difficulty: form.difficulty,
        mode: form.mode,
        packages: form.packages,
        points: Number(form.points) || 10,
        sourceNote: form.sourceNote.trim() || 'เพิ่มโดย Admin',
        description: form.description,
        starterCode: form.starterCode,
        solutionCode: form.solutionCode,
        sampleFiles: sampleFilesObj,
        testCases: builtTestCases,
        hints: form.hints.map((h) => h.trim()).filter(Boolean),
      });
      setIsEditorOpen(false);
      await fetchProblems();
      onChanged();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'บันทึกโจทย์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: ProblemDetail) => {
    if (
      !window.confirm(
        `ต้องการลบโจทย์ "#${p.orderIndex} ${p.title}" ใช่ไหม? (ประวัติการส่งของข้อนี้จะถูกลบด้วย)`
      )
    ) {
      return;
    }
    try {
      await api.deleteAdminProblem(adminToken, p.id);
      await fetchProblems();
      onChanged();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'ลบโจทย์ไม่สำเร็จ');
    }
  };

  const handleImportJson = async () => {
    setImportError(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(importJsonText);
    } catch {
      setImportError('รูปแบบ JSON ไม่ถูกต้อง กรุณาตรวจสอบเครื่องหมายปีกกาและคอมมา');
      return;
    }

    const items = Array.isArray(parsed) ? parsed : [parsed];
    setImporting(true);
    try {
      for (const item of items) {
        await api.saveAdminProblem(adminToken, item as Partial<ProblemDetail>);
      }
      setIsImportOpen(false);
      setImportJsonText('');
      await fetchProblems();
      onChanged();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'นำเข้าโจทย์ไม่สำเร็จ');
    } finally {
      setImporting(false);
    }
  };

  const existingCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...problems.map((p) => p.category)])
  );

  const visibleProblems =
    filterTrack === 'ALL'
      ? problems
      : problems.filter((p) => (p.track || 'eng-python') === filterTrack);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            คลังโจทย์ทั้งหมด ({visibleProblems.length} / {problems.length} ข้อ)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            เพิ่ม แก้ไข หรือลบโจทย์ได้ทันที เลือกกรุปได้ทั้ง วิศวะพื้นฐาน (Python) และ วิศวะหุ่นยนต์และ AI มช. (C++)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setImportError(null);
              setIsImportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-3.5 w-3.5" />
            นำเข้า JSON
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            เพิ่มโจทย์ใหม่
          </button>
        </div>
      </div>

      {/* Group Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilterTrack('ALL')}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
            filterTrack === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-indigo-600'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          ทุกกรุป ({problems.length})
        </button>
        {KNOWN_TRACKS.map((tr) => {
          const count = problems.filter((p) => (p.track || 'eng-python') === tr.id).length;
          return (
            <button
              key={tr.id}
              onClick={() => setFilterTrack(tr.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterTrack === tr.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {tr.label} ({count})
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
          กำลังโหลดคลังโจทย์...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <th className="w-14 px-3 py-2.5 text-center font-bold">#</th>
                  <th className="px-3 py-2.5 font-bold">ชื่อโจทย์</th>
                  <th className="px-3 py-2.5 font-bold">หมวดหมู่</th>
                  <th className="px-3 py-2.5 font-bold">โหมด</th>
                  <th className="w-20 px-3 py-2.5 text-center font-bold">Test Cases</th>
                  <th className="w-20 px-3 py-2.5 text-center font-bold">คะแนน</th>
                  <th className="w-28 px-3 py-2.5 text-center font-bold">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleProblems.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-3 py-2.5 text-center font-mono font-semibold text-slate-500 dark:text-slate-400">
                      {p.orderIndex}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            p.language === 'cpp'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                              : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                          }`}
                        >
                          {p.language === 'cpp' ? 'C++' : 'PY'}
                        </span>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{p.title}</p>
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                        {getTrackMeta(p.track).shortLabel} • <span className="font-mono">{p.id}</span>
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{p.category}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {p.packages.length > 0 ? p.packages.join(', ') : p.mode}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-slate-600 dark:text-slate-300">
                      {p.testCases.length}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                      {p.points}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEditModal(p)}
                          title="แก้ไขโจทย์"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-950/70 dark:hover:text-indigo-300"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          title="ลบโจทย์"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Visual Create/Edit Problem Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isEditingExisting ? `แก้ไขโจทย์: ${form.title}` : 'เพิ่มโจทย์ Python ใหม่'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  บันทึกแล้วโจทย์จะบันทึกเข้าฐานข้อมูล Turso และปรากฏให้เพื่อนฝึกได้ทันที
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 text-xs">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                  {formError}
                </div>
              )}

              {/* Basic metadata */}
              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    ชื่อโจทย์ *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="เช่น คำนวณดอกเบี้ยเงินฝาก"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    กรุป / สาขา *
                  </label>
                  <select
                    value={form.track}
                    onChange={(e) => {
                      const nextTrack = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        track: nextTrack,
                        language: nextTrack === 'rai-cmu-cpp' ? 'cpp' : 'python',
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {KNOWN_TRACKS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    หมวดหมู่ *
                  </label>
                  <input
                    list="category-suggestions"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <datalist id="category-suggestions">
                    {existingCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div className="sm:col-span-1">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    ลำดับ
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.orderIndex}
                    onChange={(e) =>
                      setForm({ ...form, orderIndex: Number(e.target.value) || 1 })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-2 py-2 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    ภาษา *
                  </label>
                  <select
                    value={form.language}
                    onChange={(e) => {
                      const nextLang = e.target.value as ProblemLanguage;
                      setForm((prev) => ({
                        ...prev,
                        language: nextLang,
                        packages: nextLang === 'cpp' ? [] : prev.packages,
                        mode:
                          nextLang === 'cpp' && (prev.mode === 'data' || prev.mode === 'function')
                            ? 'io'
                            : prev.mode,
                        starterCode:
                          !isEditingExisting &&
                          (prev.starterCode === PY_STARTER_TEMPLATE ||
                            prev.starterCode === CPP_STARTER_TEMPLATE)
                            ? nextLang === 'cpp'
                              ? CPP_STARTER_TEMPLATE
                              : PY_STARTER_TEMPLATE
                            : prev.starterCode,
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="python">🐍 Python</option>
                    <option value="cpp">⚙️ C++17</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    โหมดการตรวจ
                  </label>
                  <select
                    value={form.mode}
                    onChange={(e) =>
                      setForm({ ...form, mode: e.target.value as ProblemMode })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="io">Standard I/O (input/print หรือ cin/cout)</option>
                    {form.language === 'python' && (
                      <option value="function">Function (เขียน def)</option>
                    )}
                    <option value="file">File I/O (อ่าน/เขียนไฟล์)</option>
                    {form.language === 'python' && (
                      <option value="data">NumPy / Pandas</option>
                    )}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    ความยาก
                  </label>
                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        difficulty: e.target.value as 'easy' | 'medium',
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="easy">ง่าย</option>
                    <option value="medium">ปานกลาง</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    คะแนนเต็ม
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={form.points}
                    onChange={(e) =>
                      setForm({ ...form, points: Number(e.target.value) || 10 })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    {form.language === 'cpp' ? 'คอมไพเลอร์' : 'ไลบรารีเสริม'}
                  </label>
                  {form.language === 'cpp' ? (
                    <p className="py-2 font-mono text-[11px] text-sky-600 dark:text-sky-400">
                      g++ -std=c++17 -O2
                    </p>
                  ) : (
                    <div className="flex items-center gap-3 py-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={form.packages.includes('numpy')}
                          onChange={() => handleTogglePackage('numpy')}
                        />
                        numpy
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={form.packages.includes('pandas')}
                          onChange={() => handleTogglePackage('pandas')}
                        />
                        pandas
                      </label>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                  คำอธิบายโจทย์ * (รองรับ **ตัวหนา**, `โค้ด`, และ ```บล็อกโค้ด```)
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="อธิบายรายละเอียดโจทย์ รูปแบบ Input และ Output ที่ต้องการ..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              {/* Starter & Solution Code */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    โค้ดตั้งต้น (Starter Code)
                  </label>
                  <textarea
                    rows={5}
                    value={form.starterCode}
                    onChange={(e) => setForm({ ...form, starterCode: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-slate-900 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                    โค้ดเฉลยอ้างอิง (Solution Code)
                  </label>
                  <textarea
                    rows={5}
                    value={form.solutionCode}
                    onChange={(e) => setForm({ ...form, solutionCode: e.target.value })}
                    placeholder="# โค้ดเฉลยสำหรับเพื่อนกดดูตอนติด หรือ Admin เทียบดู"
                    className="w-full rounded-xl border border-slate-300 bg-slate-900 p-3 font-mono text-xs text-emerald-200 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              {/* Sample Data Files (for File I/O / NumPy / Pandas) */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-3.5 dark:border-sky-900/60 dark:bg-sky-950/20">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold text-sky-900 dark:text-sky-200">
                    <FileSpreadsheet className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                    ไฟล์ข้อมูลจำลอง (.txt / .csv) — สำหรับข้อ File I/O, NumPy, Pandas
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        sampleFiles: [
                          ...prev.sampleFiles,
                          { name: 'data.csv', content: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 shadow-2xs hover:bg-sky-50 dark:bg-slate-800 dark:text-sky-300 dark:hover:bg-slate-700"
                  >
                    <Plus className="h-3 w-3" />
                    เพิ่มไฟล์จำลอง
                  </button>
                </div>

                {form.sampleFiles.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    ยังไม่มีไฟล์จำลอง (ถ้าเป็นโจทย์รับค่า input() ทั่วไปไม่ต้องเพิ่มไฟล์)
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {form.sampleFiles.map((file, fIdx) => (
                      <div
                        key={fIdx}
                        className="rounded-xl border border-sky-200 bg-white p-3 dark:border-sky-900/60 dark:bg-slate-900"
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <input
                            type="text"
                            value={file.name}
                            onChange={(e) => {
                              const next = [...form.sampleFiles];
                              next[fIdx] = { ...next[fIdx], name: e.target.value };
                              setForm({ ...form, sampleFiles: next });
                            }}
                            placeholder="ชื่อไฟล์ เช่น sales.csv"
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                sampleFiles: form.sampleFiles.filter((_, i) => i !== fIdx),
                              })
                            }
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={file.content}
                          onChange={(e) => {
                            const next = [...form.sampleFiles];
                            next[fIdx] = { ...next[fIdx], content: e.target.value };
                            setForm({ ...form, sampleFiles: next });
                          }}
                          placeholder="เนื้อหาภายในไฟล์..."
                          className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Test Cases */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-bold text-indigo-950 dark:text-indigo-200">
                    ชุดทดสอบ (Test Cases) * — มี {form.testCases.length} เคส
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        testCases: [
                          ...prev.testCases,
                          createEmptyTestCase(prev.testCases.length + 1),
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3 w-3" />
                    เพิ่ม Test Case
                  </button>
                </div>

                <div className="space-y-3">
                  {form.testCases.map((tc, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-1 items-center gap-2">
                          <span className="font-mono font-bold text-slate-400">#{idx + 1}</span>
                          <input
                            type="text"
                            value={tc.label}
                            onChange={(e) => {
                              const next = [...form.testCases];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setForm({ ...form, testCases: next });
                            }}
                            placeholder="ชื่อเคส เช่น เคสปกติ"
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          />
                        </div>

                        <div className="flex items-center gap-3">
                          <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                            <input
                              type="checkbox"
                              checked={tc.hidden}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = { ...next[idx], hidden: e.target.checked };
                                setForm({ ...form, testCases: next });
                              }}
                            />
                            ซ่อนจากเพื่อน
                          </label>
                          {form.mode === 'file' && (
                            <select
                              value={tc.checkType}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = {
                                  ...next[idx],
                                  checkType: e.target.value as 'stdout' | 'file',
                                };
                                setForm({ ...form, testCases: next });
                              }}
                              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            >
                              <option value="stdout">ตรวจจาก print()</option>
                              <option value="file">ตรวจไฟล์ที่เขียน</option>
                            </select>
                          )}
                          {form.testCases.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  testCases: form.testCases.filter((_, i) => i !== idx),
                                })
                              }
                              className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {form.mode === 'function' ? (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              โค้ดเรียกฟังก์ชันเพื่อตรวจ (เช่น print(is_prime(7)))
                            </label>
                            <textarea
                              rows={3}
                              value={tc.functionTestCode}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = {
                                  ...next[idx],
                                  functionTestCode: e.target.value,
                                };
                                setForm({ ...form, testCases: next });
                              }}
                              className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              Input ที่ส่งเข้า input() (เว้นว่างได้ถ้าอ่านจากไฟล์)
                            </label>
                            <textarea
                              rows={3}
                              value={tc.stdin}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = { ...next[idx], stdin: e.target.value };
                                setForm({ ...form, testCases: next });
                              }}
                              className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                          </div>
                        )}

                        {tc.checkType === 'file' ? (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={tc.expectedFileName}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = {
                                  ...next[idx],
                                  expectedFileName: e.target.value,
                                };
                                setForm({ ...form, testCases: next });
                              }}
                              placeholder="ชื่อไฟล์ที่เพื่อนต้องเขียน เช่น passed.txt"
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                            <textarea
                              rows={2}
                              value={tc.expectedFileContent}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = {
                                  ...next[idx],
                                  expectedFileContent: e.target.value,
                                };
                                setForm({ ...form, testCases: next });
                              }}
                              placeholder="เนื้อหาที่ถูกต้องภายในไฟล์..."
                              className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              Output ที่ถูกต้อง (Expected Output) *
                            </label>
                            <textarea
                              rows={3}
                              value={tc.expectedStdout}
                              onChange={(e) => {
                                const next = [...form.testCases];
                                next[idx] = {
                                  ...next[idx],
                                  expectedStdout: e.target.value,
                                };
                                setForm({ ...form, testCases: next });
                              }}
                              className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progressive Hints */}
              <div className="space-y-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  คำใบ้ทีละขั้น (ไม่บังคับ — เว้นว่างได้)
                </label>
                {form.hints.map((hint, hIdx) => (
                  <input
                    key={hIdx}
                    type="text"
                    value={hint}
                    onChange={(e) => {
                      const next = [...form.hints];
                      next[hIdx] = e.target.value;
                      setForm({ ...form, hints: next });
                    }}
                    placeholder={`คำใบ้ที่ ${hIdx + 1}...`}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                บันทึกโจทย์
              </button>
            </div>
          </form>
        </div>
      )}

      {/* JSON Import Modal */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  นำเข้าโจทย์จาก JSON
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  วาง JSON ของโจทย์ 1 ข้อ (Object) หรือหลายข้อพร้อมกัน (Array)
                </p>
              </div>
              <button
                onClick={() => setIsImportOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-5">
              {importError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                  {importError}
                </div>
              )}
              <textarea
                rows={10}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder={`{\n  "title": "บวกเลขสองตัว",\n  "category": "9. แนวข้อสอบเพิ่มเติม",\n  "orderIndex": 26,\n  "mode": "io",\n  "description": "รับเลข 2 ตัวแล้วพิมพ์ผลบวก",\n  "testCases": [\n    { "id": "tc1", "label": "เคส 1", "stdin": "3\\n5\\n", "expectedStdout": "8" }\n  ]\n}`}
                className="w-full rounded-xl border border-slate-300 bg-slate-900 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsImportOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleImportJson}
                  disabled={importing || !importJsonText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  นำเข้าโจทย์
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
