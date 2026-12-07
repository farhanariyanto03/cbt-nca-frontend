import type { PaginatedMeta } from "@/types/paginate.type";
import type { Exam } from "@/features/operasional/exam/types/exam.type";

export interface ExamAvailableStudentProfileUser {
  id: string;
  email: string;
  profile_id: string;
  role_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ExamAvailableStudentProfile {
  id: string;
  user_type: string;
  name: string;
  phone: string;
  gender: string;
  birthdate?: string | null;
  address?: string | null;
  education?: string | null;
  status: string;
  user?: ExamAvailableStudentProfileUser | null;
}

export interface ExamAvailableStudent {
  id: string;
  profile_id: string;
  name: string;
  email: string;
  phone: string;
  gender: "male" | "female" | string;
  user_type: string;
  program_student_status: string;
  joined_at?: string | null;
  is_assigned: boolean;
  is_selected: boolean;
  exam_student_id: string | null;
  profile?: ExamAvailableStudentProfile | null;
}

export interface ExamAvailableStudentsResponse {
  success: boolean;
  message: string;
  data: ExamAvailableStudent[];
  meta?: PaginatedMeta;
}

export interface SyncExamStudentsPayload {
  profile_ids: string[];
}

export interface SyncExamStudentsResultData {
  exam?: Exam;
  assigned_count: number;
  total_students: number;
  students?: unknown[];
}

export interface SyncExamStudentsResponse {
  success: boolean;
  message: string;
  data: SyncExamStudentsResultData;
}

export interface ExamStudentQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  all?: boolean;
  status?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
}
