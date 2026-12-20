import type {
  AdminCodeInspection,
  AdminOverview,
  AuthSession,
  ProblemDetail,
  ProblemSummary,
  StudentState,
  SubmissionStatus,
} from '../types';

const STORAGE_KEY = 'pybuddy_session_v1';

export function getSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  tokenOverride?: string
): Promise<T> {
  const session = getSavedSession();
  const token = tokenOverride ?? session?.token;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `เกิดข้อผิดพลาด (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) msg = data.error;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }

  return (await res.json()) as T;
}

export const api = {
  joinRoom: (displayName: string, pin: string, roomCode: string) =>
    request<{
      token: string;
      isNew: boolean;
      user: { id: number; username: string; displayName: string };
    }>('/auth/join', {
      method: 'POST',
      body: JSON.stringify({ displayName, pin, roomCode }),
    }),

  adminLogin: (password: string) =>
    request<{ token: string; role: 'admin' }>('/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  getMe: () =>
    request<{
      auth: { role: 'student' | 'admin'; userId?: number; displayName?: string };
    }>('/auth/me'),

  getProblems: () => request<{ problems: ProblemSummary[] }>('/problems'),

  getProblem: (id: string) =>
    request<{ problem: ProblemDetail; studentState: StudentState }>(`/problems/${encodeURIComponent(id)}`),

  runCpp: (
    code: string,
    testCases: Array<{
      id: string;
      stdin?: string;
      files?: Record<string, string>;
      readOutputFile?: string;
    }>
  ) =>
    request<{
      compiled: boolean;
      compileError?: string;
      compileMs?: number;
      results: Array<{
        id: string;
        stdout: string;
        stderr: string;
        error: string | null;
        timedOut: boolean;
        fileExists: boolean;
        fileContent: string | null;
        executionMs: number;
      }>;
    }>('/run/cpp', {
      method: 'POST',
      body: JSON.stringify({ code, testCases }),
    }),

  submitResult: (payload: {
    problemId: string;
    code: string;
    status: SubmissionStatus;
    passedCount: number;
    totalCount: number;
    usedHintLevel: number;
    errorMessage: string | null;
    executionMs: number;
  }) =>
    request<{ submission: { id: number; score: number; status: SubmissionStatus } }>('/submissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMySubmissions: (problemId: string) =>
    request<{
      submissions: Array<{
        id: number;
        status: SubmissionStatus;
        passed_count: number;
        total_count: number;
        score: number;
        created_at: string;
      }>;
    }>(`/submissions/mine/${encodeURIComponent(problemId)}`),

  // Admin endpoints
  getAdminOverview: (token: string) =>
    request<AdminOverview>('/admin/overview', {}, token),

  inspectStudentProblem: (token: string, userId: number, problemId: string) =>
    request<AdminCodeInspection>(
      `/admin/user/${userId}/problem/${encodeURIComponent(problemId)}`,
      {},
      token
    ),

  updateSettings: (
    token: string,
    payload: { roomCode?: string; adminPassword?: string }
  ) =>
    request<{ ok: boolean; roomCode: string }>(
      '/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteStudent: (token: string, userId: number) =>
    request<{ ok: boolean }>(`/admin/users/${userId}`, { method: 'DELETE' }, token),

  getAdminProblems: (token: string) =>
    request<{ problems: ProblemDetail[] }>('/admin/problems', {}, token),

  saveAdminProblem: (token: string, problem: Partial<ProblemDetail>) =>
    request<{ ok: boolean; id: string }>(
      '/admin/problems',
      {
        method: 'POST',
        body: JSON.stringify(problem),
      },
      token
    ),

  deleteAdminProblem: (token: string, problemId: string) =>
    request<{ ok: boolean }>(
      `/admin/problems/${encodeURIComponent(problemId)}`,
      { method: 'DELETE' },
      token
    ),

  downloadCsv: async (token: string): Promise<void> => {
    const res = await fetch('/api/admin/export-csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('ไม่สามารถดาวน์โหลด CSV ได้');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pybuddy-scores-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
