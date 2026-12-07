import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { Program } from "@/features/master-data/programs/types/program.type";
import type { Question } from "@/features/operasional/question-bank/types/question.types";

export type ExamStatus = "draft" | "published";

export interface MyStudentSession {
  id: string;
  status: "not_started" | "ongoing" | "completed" | string;
  started_at: string | null;
  finished_at: string | null;
  score: number | null;
}

export interface Exam {
  id: string;
  program_id?: string;
  modul_id: string;
  profile_id?: string;
  title: string;
  duration?: number | null;
  start_time: string;
  finish_time: string;
  server_time?: string;
  seconds_until_start?: number;
  is_started?: boolean;
  is_ended?: boolean;
  description?: string | null;
  token_required?: boolean | number | string | null;
  token_exam?: string | boolean | null;
  random_question: boolean;
  random_option: boolean;
  show_result: boolean;
  show_discussion?: boolean;
  show_leaderboard?: boolean;
  status: ExamStatus | string;
  my_student_session?: MyStudentSession | null;
  modul?: Modul | null;
  program?: Program | null;
  exam_questions_count?: number;
  exam_questions?: ExamQuestionItem[];
  students_count?: number;
  pending_essay_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as ExamMeta, PaginatedResponse, PaginationParams };

export interface ExamApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateExamPayload {
  modul_id: string;
  title: string;
  duration: number;
  start_time: string;
  finish_time: string;
  description?: string | null;
  token_exam?: boolean;
  random_question?: boolean;
  random_option?: boolean;
  show_result?: boolean;
  show_discussion?: boolean;
  show_leaderboard?: boolean;
  status: ExamStatus | string;
}

export type UpdateExamPayload = CreateExamPayload;

export type ExamQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  modul_id?: string;
  status?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export interface AvailableQuestionBank {
  id: string;
  modul_id: string;
  profile_id: string;
  name: string;
  status: string;
  modul?: Modul | null;
  questions_count: number;
  questions: Question[];
  is_selected: boolean;
  selected_questions_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface AvailableQuestionBanksResponse {
  success: boolean;
  message: string;
  data: AvailableQuestionBank[];
}

export interface ExamQuestionAnswer {
  id: string;
  question_id: string;
  option_1?: string | null;
  option_2?: string | null;
  option_3?: string | null;
  option_4?: string | null;
  option_5?: string | null;
  essay?: string | null;
  correct_answer?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ExamQuestionDetail {
  id: string;
  question_bank_id: string;
  question_type: "multiple_choice" | "essay" | string;
  question: string;
  discussion?: string | null;
  answer?: ExamQuestionAnswer | null;
  created_at?: string;
  updated_at?: string;
}

export interface ExamQuestionBankInfo {
  id: string;
  modul_id?: string;
  profile_id?: string;
  name: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ExamQuestionItem {
  id: string;
  exam_id: string;
  question_bank_id: string;
  question_id: string;
  question_number?: number;
  weight: number;
  score?: number;
  question_bank?: ExamQuestionBankInfo;
  question: ExamQuestionDetail;
  created_at?: string;
  updated_at?: string;
}

export interface ExamQuestionsResponse {
  success: boolean;
  message: string;
  data: ExamQuestionItem[];
}

export * from "@/features/operasional/exam-student/types/exam-student.types";

export interface StudentSessionOption {
  key: "option_1" | "option_2" | "option_3" | "option_4" | "option_5" | string;
  label: "A" | "B" | "C" | "D" | "E" | string;
  text: string;
}

export interface StudentSessionAnswer {
  id: string;
  exam_student_id: string;
  exam_question_id: string;
  question_id: string;
  question_number: number;
  question_type: "multiple_choice" | "essay" | string;
  question_text: string;
  options: StudentSessionOption[];
    matrix_data?: { id: string; statement: string; correct?: any }[];
  selected_answer?: string | null;
  essay_answer?: string | null;
  is_doubtful: boolean;
  is_answered: boolean;
  weight: number;
  is_correct?: boolean | null;
  score?: number;
  correct_answer?: string | null;
  discussion?: string | null;
  answered_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StudentExamSessionData {
  exam: Exam;
  exam_student?: unknown;
  status: "not_started" | "ongoing" | "completed" | string;
  started_at?: string | null;
  finished_at?: string | null;
  score?: number | null;
  remaining_seconds: number;
  total_questions: number;
  answered_count: number;
  doubtful_count: number;
  answers: StudentSessionAnswer[];
}

export interface StudentExamSessionResponse {
  success: boolean;
  message: string;
  data: StudentExamSessionData;
}

export interface SaveStudentAnswerPayload {
  exam_student_answer_id?: string;
  exam_question_id?: string;
  question_id?: string;
  selected_answer?: string | null;
  essay_answer?: string | null;
  is_doubtful?: boolean;
}

export interface ExamLeaderboardItem {
  rank: number;
  exam_student_id: string;
  profile_id: string;
  name: string;
  gender?: string | null;
  education?: string | null;
  score: number;
  duration_seconds: number | null;
  duration_formatted: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface ExamLeaderboardResponse {
  exam_id: string;
  exam_title: string;
  show_result: boolean;
  show_leaderboard?: boolean;
  message?: string;
  total_participants: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
  podium: {
    first: ExamLeaderboardItem | null;
    second: ExamLeaderboardItem | null;
    third: ExamLeaderboardItem | null;
  };
  my_rank: ExamLeaderboardItem | null;
  rankings: ExamLeaderboardItem[];
}
