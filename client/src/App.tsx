import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { api, getSavedSession, saveSession } from './api/client';
import type { AuthSession } from './types';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProblemPage } from './pages/ProblemPage';
import { PrintSheetPage } from './pages/PrintSheetPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  const [session, setSession] = useState<AuthSession | null>(() => getSavedSession());
  const [checking, setChecking] = useState(Boolean(getSavedSession()));

  useEffect(() => {
    const saved = getSavedSession();
    if (!saved) {
      setChecking(false);
      return;
    }
    api
      .getMe()
      .catch(() => {
        saveSession(null);
        setSession(null);
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        กำลังตรวจสอบสถานะการเข้าสู่ระบบ...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar session={session} onSessionChange={setSession} />
        <Routes>
          <Route
            path="/"
            element={
              session?.role === 'student' ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage onLogin={setSession} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              session?.role === 'student' ? (
                <DashboardPage session={session} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/problem/:id"
            element={
              session?.role === 'student' ? (
                <ProblemPage />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/print"
            element={
              session?.role === 'student' ? (
                <PrintSheetPage />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
