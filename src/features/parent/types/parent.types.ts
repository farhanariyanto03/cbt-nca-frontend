import type { PaginatedMeta } from "@/types/paginate.type";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type {
  RekapPracticeItem,
  RekapPracticeStats,
  RekapPracticeListResponse,
  RekapPracticeQueryParams,
} from "@/features/rekap/practice/types/rekap-practice.types";

export type {
  RekapPracticeItem,
  RekapPracticeStats,
  RekapPracticeListResponse,
  RekapPracticeQueryParams,
};

export interface ParentExamInfo {
  id: string;
  title: string;
  program_id?: string | null;
  modul_id?: string | null;
  duration?: number;
  start_time?: string | null;
  finish_time?: string | null;
  program?: {
    id: string;
    name: string;
  } | null;
  modul?: {
    id: string;
    name: string;
  } | null;
}

export interface ParentExamRecapItem {
  id: string;
  exam_id: string;
  profile_id: string;
  status: "not_started" | "ongoing" | "completed" | string;
  started_at?: string | null;
  finished_at?: string | null;
  score?: number | null;
  pending_essay_count: number;
  profile?: Profile | null;
  student?: Profile | null;
  exam?: ParentExamInfo | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ParentExamRecapStats {
  total_sessions: number;
  completed_sessions: number;
  ongoing_sessions: number;
  average_score: number;
}

export interface ParentExamRecapResponse {
  success: boolean;
  message: string;
  data: ParentExamRecapItem[];
  stats: ParentExamRecapStats;
  meta: PaginatedMeta;
}

export interface ParentExamRecapQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  program_id?: string;
  exam_id?: string;
  student_id?: string;
}
