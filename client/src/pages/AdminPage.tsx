import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code2,
  Download,
  KeyRound,
  Loader2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { AdminCodeInspection, AdminOverview } from '../types';
import { AdminProblemsManager } from '../components/AdminProblemsManager';
import { KNOWN_TRACKS } from '../utils/tracks';

const ADMIN_TOKEN_KEY = 'pybuddy_admin_token_v1';

export function AdminPage() {
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    sessionStorage.getItem(ADMIN_TOKEN_KEY)
  );
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'scoreboard' | 'problems'>('scoreboard');
  const [scoreboardTrack, setScoreboardTrack] = useState<string>('ALL');

  // Code inspector modal
  const [inspecting, setInspecting] = useState<AdminCodeInspection | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [selectedSubIndex, setSelectedSubIndex] = useState(0);

  // Settings panel
  const [showSettings, setShowSettings] = useState(false);
  const [newRoomCode, setNewRoomCode] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  const loadOverview = useCallback(async (token: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminOverview(token);
      setOverview(data);
      setNewRoomCode(data.roomCode);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ';
      if (msg.includes('หมดอายุ') || msg.includes('401') || msg.includes('Admin')) {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdminToken(null);
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      loadOverview(adminToken);
    }
  }, [adminToken, loadOverview]);

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await api.adminLogin(password);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setAdminToken(res.token);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleInspect = async (userId: number, problemId: string) => {
    if (!adminToken) return;
    setInspectLoading(true);
    setSelectedSubIndex(0);
    try {
      const data = await api.inspectStudentProblem(adminToken, userId, problemId);
      setInspecting(data);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'เปิดดูโค้ดไม่สำเร็จ');
    } finally {
      setInspectLoading(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSettingsMsg(null);
    try {
      const res = await api.updateSettings(adminToken, {
        roomCode: newRoomCode.trim() || undefined,
        adminPassword: newAdminPassword.trim() || undefined,
      });
      setSettingsMsg(`บันทึกการตั้งค่าแล้ว (Room Code: ${res.roomCode})`);
      setNewAdminPassword('');
      loadOverview(adminToken);
    } catch (err) {
      setSettingsMsg(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    }
  };

  const handleDeleteStudent = async (userId: number, name: string) => {
    if (!adminToken) return;
    if (!window.confirm(`ต้องการลบข้อมูลและประวัติการส่งทั้งหมดของ "${name}" ใช่ไหม?`)) return;
    try {
      await api.deleteStudent(adminToken, userId);
      loadOverview(adminToken);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'ลบไม่สำเร็จ');
    }
  };

  // Admin Login Gate
  if (!adminToken) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-indigo-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                ระบบหลังบ้าน (Admin Dashboard)
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ดูตารางคะแนนเพื่อนทุกคนและเปิดตรวจโค้ดรายข้อ
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                รหัสผ่าน Admin
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่าน Admin..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:border-indigo-500 dark:focus:ring-indigo-900"
                />
              </div>
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              {loginLoading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบหลังบ้าน'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredProblems = overview
    ? scoreboardTrack === 'ALL'
      ? overview.problems
      : overview.problems.filter((p) => (p.track || 'eng-python') === scoreboardTrack)
    : [];

  const filteredMaxScore = filteredProblems.reduce((acc, p) => acc + p.points, 0);

  const filteredStudents = overview
    ? overview.students
        .map((st) => {
          let totalScore = 0;
          let solvedCount = 0;
          for (const p of filteredProblems) {
            const cell = overview.matrix[`${st.id}:${p.id}`];
            if (cell) {
              totalScore += cell.bestScore;
              if (cell.isSolved) solvedCount += 1;
            }
          }
          return { ...st, displayScore: totalScore, displaySolved: solvedCount };
        })
        .sort(
          (a, b) =>
            b.displayScore - a.displayScore ||
            b.displaySolved - a.displaySolved ||
            a.displayName.localeCompare(b.displayName, 'th')
        )
    : [];

  const avgScore =
    filteredStudents.length > 0
      ? Math.round(
          filteredStudents.reduce((s, u) => s + u.displayScore, 0) / filteredStudents.length
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            Admin Dashboard — ติดตามคะแนนเพื่อนทุกคน
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            คลิกที่ช่องคะแนนของเพื่อนคนไหนก็ได้เพื่อดูโค้ดล่าสุดและ Error ที่เพื่อนติดอยู่
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadOverview(adminToken)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            รีเฟรช
          </button>
          <button
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Settings className="h-3.5 w-3.5" />
            ตั้งค่าห้อง
          </button>
          <button
            onClick={() => api.downloadCsv(adminToken)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => {
              sessionStorage.removeItem(ADMIN_TOKEN_KEY);
              setAdminToken(null);
            }}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            ออกจาก Admin
          </button>
        </div>
      </div>

      {/* Settings Drawer */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30"
        >
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            ตั้งค่ารหัสห้องเรียนและรหัสผ่าน Admin
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Room Code (รหัสที่บอกเพื่อนเข้าห้อง)
              </label>
              <input
                type="text"
                value={newRoomCode}
                onChange={(e) => setNewRoomCode(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                เปลี่ยนรหัสผ่าน Admin ใหม่ (เว้นว่างถ้าไม่เปลี่ยน)
              </label>
              <input
                type="password"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                placeholder="รหัสผ่านใหม่..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                บันทึกการตั้งค่า
              </button>
            </div>
          </div>
          {settingsMsg && (
            <p className="mt-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              {settingsMsg}
            </p>
          )}
        </form>
      )}

      {/* Admin Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('scoreboard')}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'scoreboard'
              ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          ตารางคะแนนเพื่อน
        </button>
        <button
          onClick={() => setActiveTab('problems')}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'problems'
              ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          จัดการโจทย์ (เพิ่ม / แก้ไข / ลบ)
        </button>
      </div>

      {activeTab === 'problems' ? (
        <AdminProblemsManager
          adminToken={adminToken}
          onChanged={() => loadOverview(adminToken)}
        />
      ) : (
        <>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          {overview && (
        <>
          {/* Group Filter Bar for Scoreboard */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setScoreboardTrack('ALL')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                scoreboardTrack === 'ALL'
                  ? 'bg-slate-900 text-white dark:bg-indigo-600'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              ทุกกรุป ({overview.problems.length} ข้อ)
            </button>
            {KNOWN_TRACKS.map((tr) => {
              const count = overview.problems.filter(
                (p) => (p.track || 'eng-python') === tr.id
              ).length;
              return (
                <button
                  key={tr.id}
                  onClick={() => setScoreboardTrack(tr.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    scoreboardTrack === tr.id
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {tr.label} ({count})
                </button>
              );
            })}
          </div>

          {/* KPI Cards */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Users className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                จำนวนเพื่อนในห้อง
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {overview.students.length}{' '}
                <span className="text-sm font-normal text-slate-400">คน</span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <BarChart3 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                คะแนนเฉลี่ยในกรุปที่เลือก
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {avgScore}{' '}
                <span className="text-sm font-normal text-slate-400">
                  / {filteredMaxScore}
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Code2 className="h-4 w-4 text-sky-500 dark:text-sky-400" />
                จำนวนการส่งโค้ดทั้งหมด
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {overview.totalSubmissions}{' '}
                <span className="text-sm font-normal text-slate-400">ครั้ง</span>
              </p>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 shadow-2xs dark:border-indigo-800/70 dark:bg-indigo-950/50">
              <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Room Code ปัจจุบัน
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-indigo-900 dark:text-indigo-200">
                {overview.roomCode}
              </p>
            </div>
          </div>

          {/* Scoreboard Matrix */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                ตารางคะแนนรายข้อ (Scoreboard Matrix)
              </h2>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-emerald-500" /> ผ่านเต็ม (AC)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-amber-400" /> ลองส่งแล้วยังไม่ผ่าน
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-700" /> ยังไม่เริ่ม
                </span>
              </div>
            </div>

            {overview.students.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                ยังไม่มีเพื่อนเข้ามาในห้อง — ส่งลิงก์เว็บพร้อมรหัสห้อง{' '}
                <strong className="font-mono text-indigo-600 dark:text-indigo-400">
                  {overview.roomCode}
                </strong>{' '}
                ให้เพื่อนเริ่มลองทำได้เลย!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                      <th className="sticky left-0 z-10 min-w-[180px] border-r border-slate-200 bg-slate-50 px-3 py-2.5 font-bold dark:border-slate-800 dark:bg-slate-950">
                        เพื่อน
                      </th>
                      <th className="min-w-[85px] border-r border-slate-200 px-2.5 py-2.5 text-center font-bold dark:border-slate-800">
                        คะแนนรวม
                      </th>
                      <th className="min-w-[70px] border-r border-slate-200 px-2 py-2.5 text-center font-bold dark:border-slate-800">
                        ผ่าน
                      </th>
                      {filteredProblems.map((p) => (
                        <th
                          key={p.id}
                          title={`${p.orderIndex}. ${p.title} (${p.category})`}
                          className="min-w-[44px] px-1 py-2 text-center font-mono text-[11px] font-semibold"
                        >
                          <div>#{String(p.orderIndex).padStart(2, '0')}</div>
                          <div className="text-[10px] font-normal text-slate-400 dark:text-slate-500">
                            {p.solvedCount}/{overview.students.length}
                          </div>
                        </th>
                      ))}
                      <th className="px-2 py-2 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredStudents.map((st, idx) => (
                      <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {idx + 1}
                            </span>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">
                                {st.displayName}
                              </p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                                {st.lastActiveAt
                                  ? `ล่าสุด ${new Date(st.lastActiveAt).toLocaleTimeString('th-TH', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}`
                                  : 'ยังไม่ส่งโค้ด'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="border-r border-slate-200 px-2.5 py-2 text-center font-mono font-bold text-indigo-700 dark:border-slate-800 dark:text-indigo-400">
                          {st.displayScore}
                        </td>
                        <td className="border-r border-slate-200 px-2 py-2 text-center font-mono text-slate-600 dark:border-slate-800 dark:text-slate-300">
                          {st.displaySolved}/{filteredProblems.length}
                        </td>
                        {filteredProblems.map((p) => {
                          const cell = overview.matrix[`${st.id}:${p.id}`];
                          if (!cell) {
                            return (
                              <td
                                key={p.id}
                                className="px-1 py-2 text-center text-slate-300 dark:text-slate-700"
                              >
                                ·
                              </td>
                            );
                          }
                          return (
                            <td key={p.id} className="px-1 py-1.5 text-center">
                              <button
                                onClick={() => handleInspect(st.id, p.id)}
                                title={`${st.displayName} - ข้อ ${p.orderIndex} ${p.title}: ${cell.bestScore}/${p.points} (${cell.attempts} ครั้ง) คลิกเพื่อดูโค้ด`}
                                className={`inline-flex h-7 w-9 flex-col items-center justify-center rounded-lg font-mono text-[10px] font-bold transition-colors ${
                                  cell.isSolved
                                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-300 dark:hover:bg-emerald-800/70'
                                    : 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/60 dark:text-amber-300 dark:hover:bg-amber-800/70'
                                }`}
                              >
                                {cell.isSolved ? '✓' : cell.bestScore}
                              </button>
                            </td>
                          );
                        })}
                        <td className="px-2 py-2 text-center">
                          <button
                            onClick={() => handleDeleteStudent(st.id, st.displayName)}
                            title="ลบผู้ใช้นี้"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Problem Analytics */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              ภาพรวมอัตราการผ่านแต่ละข้อ (ไว้ดูว่าบทไหนเพื่อนติดเยอะ)
            </h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProblems.map((p) => {
                const denom = Math.max(overview.students.length, 1);
                const pct = Math.round((p.solvedCount / denom) * 100);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                        #{String(p.orderIndex).padStart(2, '0')} {p.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                        {p.solvedCount}/{overview.students.length}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${overview.students.length === 0 ? 0 : pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
        </>
      )}

      {/* Code Inspector Modal */}
      {(inspectLoading || inspecting) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              {inspecting ? (
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    โค้ดของ {inspecting.user.displayName} — {inspecting.problem.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {inspecting.problem.category} • ส่งทั้งหมด {inspecting.submissions.length} ครั้งล่าสุด
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  กำลังโหลดโค้ด...
                </div>
              )}
              <button
                onClick={() => setInspecting(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {inspecting && inspecting.submissions.length > 0 && (
              <div className="grid flex-1 gap-4 overflow-y-auto p-5 lg:grid-cols-12">
                {/* Submission History List */}
                <div className="space-y-2 lg:col-span-4">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    ประวัติการส่ง (ล่าสุดอยู่บนสุด)
                  </p>
                  {inspecting.submissions.map((sub, idx) => (
                    <button
                      key={sub.id}
                      onClick={() => setSelectedSubIndex(idx)}
                      className={`w-full rounded-xl border p-2.5 text-left text-xs transition-colors ${
                        selectedSubIndex === idx
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60'
                          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span
                          className={
                            sub.status === 'AC'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }
                        >
                          {sub.status === 'AC' ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> PASS (AC)
                            </span>
                          ) : (
                            sub.status
                          )}
                        </span>
                        <span className="font-mono dark:text-slate-200">
                          {sub.score}/{inspecting.problem.points}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        ผ่าน {sub.passed_count}/{sub.total_count} เคส • เปิดคำใบ้ระดับ {sub.used_hint_level}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                        {new Date(sub.created_at).toLocaleString('th-TH')}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Selected Submission Code */}
                <div className="space-y-3 lg:col-span-8">
                  {(() => {
                    const current = inspecting.submissions[selectedSubIndex];
                    if (!current) return null;
                    return (
                      <>
                        <div>
                          <p className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                            โค้ดที่เพื่อนส่ง:
                          </p>
                          <pre className="max-h-72 overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border dark:border-slate-800 dark:bg-slate-950">
                            {current.code}
                          </pre>
                        </div>

                        {current.error_message && (
                          <div>
                            <p className="mb-1 text-xs font-bold text-rose-700 dark:text-rose-400">
                              Error ที่เกิดขึ้น:
                            </p>
                            <pre className="max-h-36 overflow-auto rounded-xl border border-rose-200 bg-rose-50 p-3 font-mono text-[11px] text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
                              {current.error_message}
                            </pre>
                          </div>
                        )}

                        <details className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                          <summary className="cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                            เทียบกับโค้ดเฉลยอ้างอิง
                          </summary>
                          <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-emerald-200 dark:bg-slate-950">
                            {inspecting.problem.solutionCode}
                          </pre>
                        </details>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
