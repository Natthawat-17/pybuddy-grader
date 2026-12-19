import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, FileText, LogOut, ShieldCheck, Terminal, User } from 'lucide-react';
import type { AuthSession } from '../types';
import { saveSession } from '../api/client';

interface NavbarProps {
  session: AuthSession | null;
  onSessionChange: (s: AuthSession | null) => void;
}

export function Navbar({ session, onSessionChange }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    saveSession(null);
    onSessionChange(null);
    navigate('/');
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            to={session?.role === 'student' ? '/dashboard' : '/'}
            className="flex items-center gap-2 font-bold text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Terminal className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">
              PyBuddy <span className="font-normal text-indigo-600">Grader</span>
            </span>
          </Link>

          {session?.role === 'student' && (
            <nav className="hidden items-center gap-1 sm:flex">
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  location.pathname === '/dashboard'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                โจทย์ทั้งหมด
              </Link>
              <Link
                to="/print"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  location.pathname === '/print'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <FileText className="h-4 w-4" />
                ชีทโจทย์ PDF
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              location.pathname === '/admin'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span className="hidden sm:inline">ระบบหลังบ้าน (Admin)</span>
            <span className="sm:hidden">Admin</span>
          </Link>

          {session && (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <span className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <User className="h-3.5 w-3.5" />
                {session.displayName}
              </span>
              <button
                onClick={handleLogout}
                title="ออกจากระบบ"
                className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600"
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
