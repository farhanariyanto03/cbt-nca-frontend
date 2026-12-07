import type { MyStudentSession } from "@/features/operasional/exam/types/exam.type";

export type ExamStatus = "available" | "ongoing" | "completed" | "locked" | "expired";

export interface StudentModul {
  id: string;
  code: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  iconName?: string;
  gradient: string;
  totalExams: number;
  activeExams: number;
  completedExams: number;
  progressPercentage: number;
}

export interface StudentExam {
  id: string;
  modulId: string;
  modulTitle: string;
  title: string;
  subject: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  startDate: string;
  endDate: string;
  status: ExamStatus;
  score?: number;
  startedAt?: string;
  timeLeftMinutes?: number;
  tokenRequired?: boolean;
  token?: string;
  maxAttempts: number;
  attemptCount: number;
  showResult?: boolean;
  showDiscussion?: boolean;
  showLeaderboard?: boolean;
  myStudentSession?: MyStudentSession | null;
  rules: string[];
  instructions: string[];
}

export interface MockQuestion {
  id: number;
  number: number;
  questionText: string;
  options: { key: string; text: string }[];
  selectedOption?: string;
  isDoubtful?: boolean;
}
