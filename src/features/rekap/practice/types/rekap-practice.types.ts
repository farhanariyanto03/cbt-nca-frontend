import type {
  PracticeDifficulty,
  StudentPracticeAnswerItem,
} from "@/features/student/types/practice.types";
import type { PaginatedMeta } from "@/types/paginate.type";

export interface RekapPracticeItem {
  id: string;
  profile_id: string;
  student?: {
    id?: string;
    name?: string;
    phone?: string | null;
  } | null;
  question_bank_id?: string | null;
  question_bank_name?: string | null;
  modul_id?: string | null;
  modul_name?: string | null;
  program_id?: string | null;
  program_name?: string | null;
  difficulty: PracticeDifficulty;
  total_questions: number;
  question_limit?: number | null;
  answered_count: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  points: number;
  current_streak?: number;
  max_streak?: number;
  is_passed: boolean;
  stars: number;
  passing_score: number;
  status: "ongoing" | "completed";
  started_at?: string | null;
  finished_at?: string | null;
  created_at?: string | null;
}

export interface RekapPracticeStats {
  total_sessions: number;
  completed_sessions: number;
  ongoing_sessions: number;
  average_score: number;
  average_points?: number;
}

export interface RekapPracticeListResponse {
  success: boolean;
  message: string;
  data: RekapPracticeItem[];
  stats: RekapPracticeStats;
  meta: PaginatedMeta;
}

export interface RekapPracticeDetailResponse {
  success: boolean;
  message: string;
  data: {
    practice: RekapPracticeItem;
    difficulty: PracticeDifficulty;
    total_questions: number;
    answered_count: number;
    correct_count: number;
    wrong_count: number;
    score: number;
    points: number;
    current_streak?: number;
    max_streak?: number;
    is_passed: boolean;
    stars: number;
    passing_score: number;
    status: "ongoing" | "completed";
    started_at?: string | null;
    finished_at?: string | null;
    answers: StudentPracticeAnswerItem[];
  };
}

export interface RekapPracticeStudentSummary {
  profile_id: string;
  name: string;
  phone?: string | null;
  total_sessions: number;
  completed_sessions: number;
  ongoing_sessions: number;
  best_score: number | null;
  average_score: number | null;
  best_points?: number | null;
  average_points?: number | null;
  last_practiced_at?: string | null;
}

export interface RekapPracticeStudentsResponse {
  success: boolean;
  message: string;
  data: RekapPracticeStudentSummary[];
  meta: PaginatedMeta;
}

export interface RekapPracticeStudentsQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
}

export interface RekapPracticeQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  program_id?: string;
  modul_id?: string;
  profile_id?: string;
  difficulty?: string;
  status?: string;
}
