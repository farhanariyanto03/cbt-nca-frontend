import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { Program } from "@/features/master-data/programs/types/program.type";
import type { User } from "@/features/master-data/user/types/user.types";

export type UserType = "student" | "tentor" | "owner" | "admin";
export type Gender = "male" | "female";
export type ProfileStatus = "active" | "inactive";

export interface Profile {
  id: string;
  bimbel_id?: string | null;
  bimbel?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  user_type: UserType | string;
  name: string;
  phone: string;
  gender: Gender | string;
  birthdate: string;
  address: string;
  education?: string | null;
  status: ProfileStatus | string;
  hourly_rate?: number | string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  user?: User | null;
  programs?: Program[];
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as ProfileMeta, PaginatedResponse, PaginationParams };

export interface ProfileApiResponse<T = Profile> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateProfilePayload {
  bimbel_id?: string | null;
  user_type: string;
  name: string;
  phone: string;
  gender: string;
  birthdate: string;
  address: string;
  education?: string;
  hourly_rate?: number | string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  status: string;
  program_ids?: string[];
  email?: string;
  password?: string;
}

export type UpdateProfilePayload = Partial<CreateProfilePayload>;

export type ProfileQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  user_type?: string;
};

export interface ImportProfilesPayload {
  file: File;
  user_type?: string;
}

export interface ImportProfilesResponse {
  success: boolean;
  message: string;
  data?: {
    imported_count: number;
  };
}