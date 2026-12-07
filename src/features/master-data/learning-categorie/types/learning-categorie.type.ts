import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";

export interface LearningCategorie {
    id: string;
    name: string;
    description: string;
    status: string;
    created_at?: string;
    updated_at?: string;
}

export type { PaginatedMeta as LearningCategorieMeta, PaginatedResponse, PaginationParams }

export interface LearningCategorieApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta?: PaginatedMeta;
}

export interface CreateLearningCategoriePayload {
    name: string;
    description?: string;
}

export type UpdateLearningCategoriePayload = CreateLearningCategoriePayload;

export type LearningCategorieQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};