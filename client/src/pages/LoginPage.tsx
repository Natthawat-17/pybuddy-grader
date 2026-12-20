import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, Terminal, User } from 'lucide-react';
import { api, saveSession } from '../api/client';
import type { AuthSession } from '../types';

interface LoginPageProps {
  onLogin: (session: AuthSession) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [pin, setPin] = useState('');
  const [roomCode, setRoomCode] = useState('PY101');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.joinRoom(displayName.trim(), pin.trim(), roomCode.trim());
      const session: AuthSession = {
        token: res.token,
        role: 'student',
        displayName: res.user.displayName,
        userId: res.user.id,
      };
      saveSession(session);
      onLogin(session);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-sky-50 px-4 py-10 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60">
      <div className="grid w-full max-w-4xl items-center gap-8 md:grid-cols-2">
        {/* Intro Side */}
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            ฝึก Python & C++ เตรียมสอบสำหรับมือใหม่
          </div>
          <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl dark:text-white">
            เขียนโค้ดได้เลยบนเว็บ
            <span className="block text-indigo-600 dark:text-indigo-400">
              ไม่ต้องลงโปรแกรมอะไรเลย
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            รวมโจทย์ฝึกหัดทั้ง <strong>Python</strong> (พื้นฐาน, File I/O, NumPy, Pandas) และ{' '}
            <strong>C++17</strong> (cin/cout, vector, STL, fstream) พร้อมคำแปล Error ภาษาไทยและคำใบ้ทีละขั้น
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                💡 แปล Error ภาษาไทย
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                รู้ทันทีว่าผิดบรรทัดไหนและแก้ยังไง
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                📊 ครบ File / NumPy / Pandas
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                มีไฟล์ CSV จำลองให้ลองอ่าน-เขียนจริง
              </p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-indigo-100/50 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                เข้าห้องฝึกเขียนโค้ด
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                เข้าครั้งแรกสร้างชื่อให้อัตโนมัติ ครั้งต่อไปใช้ชื่อและ PIN เดิม
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                ชื่อเล่น หรือ ชื่อจริง
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="เช่น พลอย, ต้น, Somchai"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:ring-indigo-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  รหัส PIN 4 หลัก
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="เช่น 1234"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 font-mono text-sm tracking-widest text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:ring-indigo-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  รหัสห้องเรียน
                </label>
                <input
                  type="text"
                  required
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="PY101"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-900"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? 'กำลังเข้าสู่ระบบ...' : 'เริ่มฝึกทำโจทย์เลย'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              สำหรับผู้ดูแล / ดูคะแนนเพื่อนทุกคน (Admin Panel)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
