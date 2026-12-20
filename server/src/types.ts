export type ProblemLanguage = 'python' | 'cpp';
export type ProblemTrack = 'eng-python' | 'rai-cmu-cpp';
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
  /** Python snippet executed after user's code to test a function and print result or assert */
  functionTestCode?: string;
  /** Optional tolerance for numeric outputs (useful for float / NumPy / Pandas) */
  numericTolerance?: number;
}

export interface Problem {
  id: string;
  orderIndex: number;
  language?: ProblemLanguage;
  track?: string;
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

export interface User {
  id: number;
  username: string;
  displayName: string;
  createdAt: string;
}

export type SubmissionStatus = 'AC' | 'WA' | 'RE' | 'TLE';

export interface Submission {
  id: number;
  userId: number;
  problemId: string;
  code: string;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  score: number;
  usedHintLevel: number;
  errorMessage: string | null;
  executionMs: number;
  createdAt: string;
}
