import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Role } from "@/features/master-data/role/types/role.types";
import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";

export interface User {
  id: string;
  email: string;
  profile_id?: string | null;
  role_id: string;
  profile?: Profile | null;
  role?: Role | null;
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as UserMeta, PaginatedResponse, PaginationParams };

export interface UserApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateUserPayload {
  email: string;
  password?: string;
  profile_id?: string | null;
  role_id: string;
}

export type UpdateUserPayload = CreateUserPayload;

export type UserQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

