import type { Exam } from "@/features/operasional/exam/types/exam.type";
import type { PaginatedResponse } from "@/types/paginate.type";

export type StudentAnswerOption = {
  key: string;
  label: string;
  text: string;
};

export type StudentAnswerItem = {
  id: string;
  exam_student_id: string;
  exam_question_id: string;
  question_id: string;
  question_number: number;
  question_type: "multiple_choice" | "essay" | string;
  question_text: string;
  options: StudentAnswerOption[];
  matrix_data?: any[];
  selected_answer: string | null;
  essay_answer: string | null;
  is_doubtful: boolean;
  is_answered: boolean;
  weight: number;
  is_correct: boolean | null;
  score: number;
  correct_answer: string | null;
  discussion: string | null;
  answered_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ExamStudentProfile = {
  id: string;
  user_type?: string;
  name: string;
  phone?: string | null;
  gender?: string | null;
  birthdate?: string | null;
  address?: string | null;
  education?: string | null;
  status?: string;
  user?: {
    id: string;
    email: string;
    profile_id: string;
    role_id: string;
  };
};

export type ExamStudentDetail = {
  id: string;
  exam_id: string;
  profile_id: string;
  status: "not_started" | "in_progress" | "ongoing" | "completed" | "finished" | string;
  started_at: string | null;
  finished_at: string | null;
  score: number | null;
  pending_essay_count?: number;
  profile?: ExamStudentProfile;
  student?: ExamStudentProfile;
  exam?: Exam;
  created_at: string;
  updated_at: string;
};

export type StudentExamAnswersData = {
  exam_student: ExamStudentDetail;
  answers: StudentAnswerItem[];
};

export type StudentExamAnswersResponse = {
  success: boolean;
  message: string;
  data: StudentExamAnswersData;
};

export type ExamStudentListResponse = PaginatedResponse<ExamStudentDetail>;
