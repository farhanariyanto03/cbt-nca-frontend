export type PracticeDifficulty = "easy" | "medium" | "hard" | "mixed";

export const PRACTICE_DIFFICULTY_META: Record<
  PracticeDifficulty,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  easy: {
    label: "Tahap 1 • Mudah",
    shortLabel: "Mudah",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800",
  },
  medium: {
    label: "Tahap 2 • Sedang",
    shortLabel: "Sedang",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800",
  },
  hard: {
    label: "Tahap 3 • Sulit",
    shortLabel: "Sulit",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800",
  },
  mixed: {
    label: "Tantangan Campuran",
    shortLabel: "Campuran",
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800",
  },
};

export interface PracticeStageInfo {
  difficulty: PracticeDifficulty;
  total_questions: number;
  is_unlocked: boolean;
  is_passed: boolean;
  stars: number;
  best_score: number | null;
  last_score: number | null;
  best_points?: number | null;
  last_points?: number | null;
  completed_attempts: number;
  has_ongoing: boolean;
  ongoing_practice_id: string | null;
}

export interface StudentPracticeModulBankItem {
  id: string;
  name: string;
  total_questions: number;
}

export interface StudentPracticeQuestionBank {
  id: string;
  modul_id?: string;
  name: string;
  modul_name?: string | null;
  description?: string | null;
  program_id?: string | null;
  program_name?: string | null;
  category_name?: string | null;
  total_question_banks?: number;
  bank_names?: string[];
  question_banks?: StudentPracticeModulBankItem[];
  total_questions: number;
  passing_score?: number;
  total_stars?: number;
  max_stars?: number;
  recommended_difficulty?: PracticeDifficulty;
  stages?: PracticeStageInfo[];
  has_ongoing: boolean;
  ongoing_practice_id: string | null;
  ongoing_difficulty?: PracticeDifficulty | null;
  completed_attempts: number;
  best_score: number | null;
  last_score: number | null;
  best_points?: number | null;
  last_points?: number | null;
  last_practiced_at: string | null;
}

export type StudentPracticeModul = StudentPracticeQuestionBank;

export interface StudentPracticeAnswerOption {
  key: string;
  label: string;
  text: string;
}

export interface StudentPracticeMatrixRow {
  id: string;
  statement: string;
  correct?: string | null;
}

export type PracticeQuestionType =
  | "multiple_choice"
  | "multiple_choice_complex"
  | "matrix"
  | "essay";

export interface StudentPracticeAnswerItem {
  id: string;
  student_practice_id: string;
  question_id: string;
  question_number: number;
  question_type: PracticeQuestionType;
  difficulty?: "easy" | "medium" | "hard";
  question_text: string;
  question_bank_id?: string | null;
  question_bank_name?: string | null;
  options: StudentPracticeAnswerOption[];
  matrix_data: StudentPracticeMatrixRow[];
  selected_answer: string | null;
  is_answered: boolean;
  is_correct: boolean | null;
  score: number;
  points: number;
  time_spent_seconds?: number | null;
  shown_at?: string | null;
  correct_answer: string | null;
  discussion: string | null;
  answered_at: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StudentPracticeSession {
  id: string;
  profile_id?: string;
  question_bank_id: string;
  question_bank_name?: string;
  modul_id?: string;
  modul_name?: string;
  program_id?: string;
  program_name?: string;
  difficulty?: PracticeDifficulty;
  total_questions: number;
  question_limit?: number | null;
  is_random?: boolean;
  answered_count: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  points: number;
  current_streak?: number;
  max_streak?: number;
  is_passed?: boolean;
  stars?: number;
  passing_score?: number;
  status: "ongoing" | "completed";
  started_at: string;
  finished_at: string | null;
  answers?: StudentPracticeAnswerItem[];
  created_at?: string;
  updated_at?: string;
}

export interface StudentPracticeSessionDetail {
  practice: StudentPracticeSession;
  difficulty?: PracticeDifficulty;
  total_questions: number;
  question_limit?: number | null;
  is_random?: boolean;
  answered_count: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  points: number;
  current_streak?: number;
  max_streak?: number;
  is_passed?: boolean;
  stars?: number;
  passing_score?: number;
  next_difficulty?: PracticeDifficulty | null;
  status: "ongoing" | "completed";
  started_at: string;
  finished_at: string | null;
  answers: StudentPracticeAnswerItem[];
}

export interface StartPracticePayload {
  modul_id?: string;
  question_bank_id?: string | null;
  difficulty?: PracticeDifficulty;
  force_new?: boolean;
  limit?: number | null;
  random?: boolean;
}

export interface CheckPracticeAnswerPayload {
  answer_id?: string;
  question_id?: string;
  question_number?: number;
  selected_answer: string;
}

export interface PracticeHistoryItem {
  id: string;
  profile_id?: string;
  modul_id?: string | null;
  modul_name?: string | null;
  program_id?: string | null;
  program_name?: string | null;
  question_bank_id?: string | null;
  question_bank_name?: string | null;
  difficulty?: PracticeDifficulty;
  total_questions: number;
  question_limit?: number | null;
  is_random?: boolean;
  answered_count: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  points: number;
  current_streak?: number;
  max_streak?: number;
  is_passed?: boolean;
  stars?: number;
  status: "ongoing" | "completed";
  started_at: string;
  finished_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface PracticeHistoryMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PracticeHistoryResponse {
  data: PracticeHistoryItem[];
  meta?: PracticeHistoryMeta;
  current_page?: number;
  last_page?: number;
  total?: number;
  per_page?: number;
}

export interface PracticeLeaderboardEntry {
  rank: number;
  profile_id: string;
  name: string;
  total_points: number;
  total_score: number;
  avg_score: number;
  max_streak: number;
  completed_stages: number;
  completed_moduls: number;
  is_me: boolean;
}

export interface PracticeLeaderboardParams {
  program_id?: string;
  modul_id?: string;
  limit?: number;
}
