import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Question } from "./question.types";
export * from "./question.types";

// Question Bank
export interface QuestionBank {
  id: string;
  modul_id: string;
  profile_id: string;
  name: string;
  status?: string;
  practice?: boolean | number;
  modul?: Modul | null;
  profile?: Profile | null;
  questions_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateQuestionBankPracticePayload {
  practice: 0 | 1;
}

// Detail variant includes the full questions array
export interface QuestionBankDetail extends QuestionBank {
  questions: Question[];
}

export type { PaginatedMeta as QuestionBankMeta, PaginatedResponse, PaginationParams };

export interface QuestionBankApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateQuestionBankPayload {
  bimbel_id?: string;
  modul_id: string;
  profile_id?: string;
  name: string;
  status?: string;
}

export type UpdateQuestionBankPayload = Partial<CreateQuestionBankPayload>;

export type QuestionBankQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  modul_id?: string;
  profile_id?: string;
  status?: string;
};