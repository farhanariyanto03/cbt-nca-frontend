import type { PaginatedMeta } from "@/types/paginate.type";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Program } from "@/features/master-data/programs/types/program.type";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { TeachingJournal } from "@/features/operasional/teaching-journal/types/teaching-journal.types";

export type ClassType = "offline" | "online";

export type TeachingScheduleStatus =
  | "scheduled"
  | "ongoing"
  | "completed"
  | "cancelled";

export type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday"
  | "senin"
  | "selasa"
  | "rabu"
  | "kamis"
  | "jumat"
  | "sabtu"
  | "minggu";

export interface RecurringDayItem {
  day: string;
  start_time: string;
  end_time: string;
  room_or_link?: string | null;
  class_type?: ClassType;
}

export interface BatchScheduleItem {
  teaching_date: string;
  start_time: string;
  end_time: string;
  room_or_link?: string | null;
  class_type?: ClassType;
  title?: string | null;
}

export interface TeachingScheduleStats {
  total_sessions: number;
  scheduled_sessions: number;
  ongoing_sessions: number;
  completed_sessions: number;
  cancelled_sessions: number;
  total_tentors: number;
  total_programs: number;
  total_groups: number;
}

export interface GroupedScheduleProgress {
  total_sessions: number;
  scheduled_sessions: number;
  ongoing_sessions: number;
  completed_sessions: number;
  cancelled_sessions: number;
}

export interface GroupedScheduleDayPattern {
  day: string;
  start_time: string;
  end_time: string;
  room_or_link?: string | null;
  class_type?: ClassType;
}

export interface GroupedTeachingSchedule {
  group_id: string | null;
  title: string;
  tentor_id?: string;
  program_id?: string;
  modul_id?: string | null;
  class_type?: ClassType;
  room_or_link?: string | null;
  tentor?: {
    id: string;
    name: string;
    phone?: string | null;
  } | null;
  program?: {
    id: string;
    name: string;
  } | null;
  modul?: {
    id: string;
    name: string;
  } | null;
  date_range: {
    start_date: string;
    end_date: string;
  };
  days_pattern: GroupedScheduleDayPattern[];
  progress: GroupedScheduleProgress;
  sessions: TeachingSchedule[];
}

export interface TeachingScheduleCreator {
  id?: string;
  email?: string;
  name?: string;
}

export interface TeachingSchedule {
  id: string;
  bimbel_id?: string | null;
  group_id?: string | null;
  tentor_id: string;
  program_id: string;
  modul_id?: string | null;
  title: string;
  day_of_week?: string | null;
  teaching_date: string;
  start_time: string;
  end_time: string;
  class_type: ClassType;
  room_or_link?: string | null;
  status: TeachingScheduleStatus;
  notes?: string | null;
  created_by?: string | null;
  tentor?: Profile | null;
  program?: Program | null;
  modul?: Modul | null;
  creator?: TeachingScheduleCreator | null;
  has_journal?: boolean;
  journal?: TeachingJournal | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTeachingSchedulePayload {
  tentor_id: string;
  program_id: string;
  modul_id?: string | null;
  title: string;
  class_type?: ClassType;
  room_or_link?: string | null;
  status?: TeachingScheduleStatus;
  notes?: string | null;

  // Single mode
  teaching_date?: string;
  start_time?: string;
  end_time?: string;

  // Recurring days mode
  start_date?: string;
  end_date?: string;
  days?: RecurringDayItem[];

  // Batch multi-dates mode
  schedules?: BatchScheduleItem[];
}

export interface UpdateTeachingSchedulePayload {
  tentor_id?: string;
  program_id?: string;
  modul_id?: string | null;
  title?: string;
  teaching_date?: string;
  start_time?: string;
  end_time?: string;
  class_type?: ClassType;
  room_or_link?: string | null;
  status?: TeachingScheduleStatus;
  notes?: string | null;
  update_group?: boolean;
}

export interface TeachingScheduleQueryParams {
  bimbel_id?: string;
  group_id?: string;
  tentor_id?: string;
  program_id?: string;
  modul_id?: string;
  day_of_week?: string;
  class_type?: ClassType;
  status?: TeachingScheduleStatus;
  teaching_date?: string;
  date_from?: string;
  date_to?: string;
  month?: number | string;
  year?: number | string;
  search?: string;
  view?: "grouped" | "calendar" | "by_date";
  page?: number;
  per_page?: number;
  all?: boolean;
  sort_by?: string;
  order_by?: "asc" | "desc";
}

export interface TeachingScheduleApiResponse<T = TeachingSchedule> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}
