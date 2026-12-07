import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";
import type { Program } from "@/features/master-data/programs/types/program.type";

export interface ModulProfile {
  id: string;
  name: string;
  user_type?: string;
}

export type ModulTentor = ModulProfile;
export type ModulTeacher = ModulProfile;

export interface Modul {
  id: string;
  program_id: string;
  name: string;
  description?: string | null;
  status: string;
  program?: Program | null;
  profiles?: ModulProfile[];
  tentors?: ModulProfile[];
  teachers?: ModulProfile[];
  exams_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as ModulMeta, PaginatedResponse, PaginationParams };

export interface ModulApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateModulPayload {
  program_id: string;
  name: string;
  description?: string;
  status?: string;
  profile_ids?: string[];
  tentor_ids?: string[];
  teacher_ids?: string[];
}

export type UpdateModulPayload = CreateModulPayload;

export type ModulQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  program_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

