import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";

export type BimbelStatus = "active" | "inactive" | "suspended";

export interface BimbelOwner {
  id: string;
  name: string;
  phone?: string | null;
  user?: {
    id: string;
    email: string;
  } | null;
}

export interface Bimbel {
  id: string;
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  status: BimbelStatus;
  subscription_price?: number;
  subscription_expires_at?: string | null;
  max_students: number;
  max_teachers: number;
  max_tentors?: number;
  total_tentors?: number;
  tentor_quota_percent?: number;
  students_count?: number;
  teachers_count?: number;
  tentors_count?: number;
  programs_count?: number;
  exams_count?: number;
  owners?: BimbelOwner[];
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as BimbelMeta, PaginatedResponse, PaginationParams };

export interface BimbelApiResponse<T = Bimbel> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateBimbelPayload {
  name: string;
  slug?: string;
  email?: string;
  phone?: string;
  address?: string;
  status?: BimbelStatus;
  subscription_price?: number;
  subscription_expires_at?: string;
  max_students?: number;
  max_teachers?: number;
  owner_name?: string;
  owner_email?: string;
  owner_password?: string;
  owner_phone?: string;
}

export type UpdateBimbelPayload = Partial<Omit<CreateBimbelPayload, "owner_name" | "owner_email" | "owner_password" | "owner_phone">>;

export type BimbelQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  status?: BimbelStatus;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
