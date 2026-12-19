import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, FileText, LogOut, Moon, ShieldCheck, Sun, Terminal, User } from 'lucide-react';
import type { AuthSession } from '../types';
import { saveSession } from '../api/client';

interface NavbarProps {
  session: AuthSession | null;
  onSessionChange: (s: AuthSession | null) => void;
}

export function Navbar({ session, onSessionChange }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const [isDark, setIsDark] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('pybuddy_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('pybuddy_theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => {
    saveSession(null);
    onSessionChange(null);
    navigate('/');
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            to={session?.role === 'student' ? '/dashboard' : '/'}
            className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Terminal className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">
              PyBuddy <span className="font-normal text-indigo-600 dark:text-indigo-400">Grader</span>
            </span>
          </Link>

          {session?.role === 'student' && (
            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  location.pathname === '/dashboard'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                โจทย์ทั้งหมด
              </Link>
              <Link
                to="/print"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  location.pathname === '/print'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <FileText className="h-4 w-4" />
                ชีทโจทย์ PDF
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDark((d) => !d)}
            title={isDark ? 'สลับเป็นโหมดสว่าง (Light)' : 'สลับเป็นโหมดมืด (Dark)'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            to="/admin"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              location.pathname === '/admin'
                ? 'bg-slate-900 text-white dark:bg-indigo-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">ระบบหลังบ้าน (Admin)</span>
            <span className="sm:hidden">Admin</span>
          </Link>

          {session && (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-700">
              <span className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                <User className="h-3.5 w-3.5" />
                {session.displayName}
              </span>
              <button
                onClick={handleLogout}
                title="ออกจากระบบ"
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ออก</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
