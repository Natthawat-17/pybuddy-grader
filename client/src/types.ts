export type ProblemLanguage = 'python' | 'cpp';
export type ProblemMode = 'io' | 'function' | 'file' | 'data';

export interface TestCase {
  id: string;
  label: string;
  hidden?: boolean;
  stdin?: string;
  files?: Record<string, string>;
  expectedStdout?: string;
  expectedFile?: {
    name: string;
    content: string;
  };
  functionTestCode?: string;
  numericTolerance?: number;
}

export interface ProblemSummary {
  id: string;
  orderIndex: number;
  language: ProblemLanguage;
  track: string;
  category: string;
  title: string;
  difficulty: 'easy' | 'medium';
  mode: ProblemMode;
  packages: string[];
  points: number;
  sourceNote: string;
  description: string;
  sampleFiles: Record<string, string>;
  testCaseCount: number;
  sampleTestCases: TestCase[];
  progress: {
    status: 'AC' | 'ATTEMPTED' | 'NOT_STARTED';
    bestScore: number;
    attempts: number;
  };
}

export interface ProblemDetail {
  id: string;
  orderIndex: number;
  language: ProblemLanguage;
  track: string;
  category: string;
  title: string;
  difficulty: 'easy' | 'medium';
  mode: ProblemMode;
  packages: string[];
  description: string;
  starterCode: string;
  sampleFiles: Record<string, string>;
  testCases: TestCase[];
  hints: string[];
  solutionCode: string;
  sourceNote: string;
  points: number;
}

export interface StudentState {
  latestCode: string | null;
  bestScore: number;
  isSolved: boolean;
}

export type SubmissionStatus = 'AC' | 'WA' | 'RE' | 'TLE';

export interface TestCaseResult {
  testCaseId: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  status: SubmissionStatus;
  stdin?: string;
  expected: string;
  actual: string;
  targetFileName?: string;
  errorRaw?: string;
  friendlyError?: {
    title: string;
    explanation: string;
    tip: string;
    lineNumber?: number;
  };
  executionMs: number;
}

export interface AuthSession {
  token: string;
  role: 'student' | 'admin';
  displayName: string;
  userId?: number;
}

export interface AdminOverview {
  roomCode: string;
  maxPossibleScore: number;
  totalSubmissions: number;
  problems: Array<{
    id: string;
    orderIndex: number;
    language?: ProblemLanguage;
    track?: string;
    category: string;
    title: string;
    difficulty: string;
    mode: string;
    points: number;
    solvedCount: number;
    attemptedCount: number;
  }>;
  students: Array<{
    id: number;
    username: string;
    displayName: string;
    createdAt: string;
    totalScore: number;
    maxPossibleScore: number;
    solvedCount: number;
    attemptedCount: number;
    lastActiveAt: string | null;
  }>;
  matrix: Record<
    string,
    {
      status: SubmissionStatus;
      bestScore: number;
      attempts: number;
      latestSubmissionId: number;
      usedHintLevel: number;
      updatedAt: string;
      isSolved: boolean;
    }
  >;
}

export interface AdminCodeInspection {
  user: { id: number; displayName: string };
  problem: {
    id: string;
    title: string;
    category: string;
    points: number;
    solutionCode: string;
  };
  submissions: Array<{
    id: number;
    code: string;
    status: SubmissionStatus;
    passed_count: number;
    total_count: number;
    score: number;
    used_hint_level: number;
    error_message: string | null;
    execution_ms: number;
    created_at: string;
  }>;
}
