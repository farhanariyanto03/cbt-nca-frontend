import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { LearningCategorie } from "@/features/master-data/learning-categorie/types/learning-categorie.type";

export interface ProgramModule {
  id: string;
  program_id: string;
  name: string;
  description: string;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface Program {
  id: string;
  learning_category_id: string;
  name: string;
  thumbnail?: string | null;
  description?: string | null;
  price: number;
  daily_price?: number | null;
  weekly_price?: number | null;
  status: string;
  learning_category?: LearningCategorie | null;
  moduls?: ProgramModule[];
  moduls_count?: number;
  students_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as ProgramMeta, PaginatedResponse, PaginationParams };

export interface ProgramApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateProgramPayload {
  learning_category_id: string;
  name: string;
  thumbnail?: string;
  description?: string;
  price: number;
  daily_price?: number | null;
  weekly_price?: number | null;
  status?: string;
}

export type UpdateProgramPayload = CreateProgramPayload;

export type ProgramQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  learning_category_ids?: string | string[];
  status?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
