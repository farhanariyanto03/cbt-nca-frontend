import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { Program } from "@/features/master-data/programs/types/program.type";
import type { User } from "@/features/master-data/user/types/user.types";

export type UserType = "student" | "parent" | "tentor" | "owner";
export type Gender = "male" | "female";
export type ProfileStatus = "active" | "inactive";
export type BillingCycle = "daily" | "weekly" | "monthly" | "custom";

export interface ProgramEnrollment {
  program_id: string;
  program_name?: string | null;
  billing_cycle: BillingCycle;
  custom_price?: number | null;
  effective_price?: number | null;
  status?: string;
}

export interface ProfileRelationItem {
  id: string;
  name: string;
  phone?: string | null;
  status?: string;
}

export interface Profile {
  id: string;
  role_id?: string;
  role?: { id: string; name: string } | null;
  user_type?: UserType | string;
  name: string;
  phone: string;
  gender: Gender | string;
  birthdate: string;
  address: string;
  education?: string | null;
  status: ProfileStatus | string;
  session_rate?: number | string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  user?: User | null;
  programs?: Program[];
  program_enrollments?: ProgramEnrollment[];
  students?: ProfileRelationItem[];
  parents?: ProfileRelationItem[];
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
  role_id?: string;
  user_type?: string;
  name: string;
  phone: string;
  gender: string;
  birthdate: string;
  address: string;
  education?: string;
  session_rate?: number | string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  status: string;
  program_ids?: string[];
  program_enrollments?: Array<{
    program_id: string;
    billing_cycle?: BillingCycle;
    custom_price?: number | null;
  }>;
  student_ids?: string[];
  email?: string;
  password?: string;
}

export type UpdateProfilePayload = Partial<CreateProfilePayload>;

export type ProfileQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  role_id?: string;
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