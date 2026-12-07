import type { PaginatedMeta } from "@/types/paginate.type";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { TeachingSchedule } from "@/features/operasional/teaching-schedule/types/teaching-schedule.types";

export type TeachingJournalStatus = "submitted" | "approved" | "cancelled" | "rejected";

export interface TeachingJournalApprover {
  id?: string;
  name?: string;
  email?: string;
}

export interface TeachingJournal {
  id: string;
  bimbel_id?: string | null;
  teaching_schedule_id: string;
  tentor_id: string;
  material_title: string;
  material_description: string;
  proof_image: string;
  proof_image_url?: string | null;
  student_notes?: string | null;
  status: TeachingJournalStatus;
  submitted_at?: string | null;
  approved_by?: string | null;
  approved_at?: string | null;
  rejection_reason?: string | null;
  tentor?: Profile | null;
  schedule?: TeachingSchedule | null;
  approver?: TeachingJournalApprover | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface SubmitTeachingJournalPayload {
  material_title: string;
  material_description: string;
  student_notes?: string | null;
  proof_image?: File | null;
}

export interface VerifyTeachingJournalPayload {
  status: "approved" | "cancelled" | "rejected";
  rejection_reason?: string | null;
  reason?: string | null;
}

export interface TeachingJournalQueryParams {
  bimbel_id?: string;
  teaching_schedule_id?: string;
  tentor_id?: string;
  status?: TeachingJournalStatus;
  search?: string;
  page?: number;
  per_page?: number;
  all?: boolean;
  sort_by?: string;
  order_by?: "asc" | "desc";
}

export interface TeachingJournalApiResponse<T = TeachingJournal> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

