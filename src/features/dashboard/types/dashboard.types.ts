export interface BimbelTenantInfo {
  id: string;
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  status: string;
  subscription_expires_at?: string | null;
  max_students: number;
  total_students: number;
  student_quota_percent: number;
  max_teachers?: number;
  total_teachers?: number;
  teacher_quota_percent?: number;
  max_tentors?: number;
  total_tentors?: number;
  total_tentor?: number;
  tentor_quota_percent?: number;
}

export interface OwnerSummary {
  total_students: number;
  max_students?: number;
  student_quota_percent?: number;
  total_teachers?: number;
  max_teachers?: number;
  teacher_quota_percent?: number;
  total_tentors?: number;
  max_tentors?: number;
  tentor_quota_percent?: number;
  total_programs: number;
  active_programs: number;
  total_moduls: number;
  total_exams: number;
  total_participants: number;
  completed_participants: number;
  completion_rate: number;
  active_exams_today: number;
  total_revenue?: number;
}

export interface MonthlyGrowthItem {
  month: string;
  students: number;
  revenue?: number;
}

export interface ProgramDistributionItem {
  id: string;
  name: string;
  category: string;
  students_count: number;
  price?: number;
  total_revenue?: number;
}

export interface LiveExamItem {
  id: string;
  title: string;
  program_name: string;
  modul_name: string;
  start_time: string | null;
  finish_time: string | null;
  duration: number;
  token_exam: string | null;
  status: string;
  total_students: number;
  completed_students: number;
  ongoing_students: number;
}

export interface QuestionCapacity {
  total_banks: number;
  total_questions: number;
  multiple_choice_count: number;
  essay_count: number;
}

export interface OwnerDashboardData {
  bimbel?: BimbelTenantInfo | null;
  summary: OwnerSummary;
  monthly_growth: MonthlyGrowthItem[];
  program_distribution: ProgramDistributionItem[];
  live_exams: LiveExamItem[];
  question_capacity: QuestionCapacity;
}

export interface AdminSummary {
  total_bimbels: number;
  active_bimbels: number;
  inactive_bimbels: number;
  total_subscription_revenue: number;
  total_students: number;
  total_teachers?: number;
  total_tentors?: number;
  total_programs: number;
  active_programs: number;
  total_moduls: number;
  total_exams: number;
  total_question_banks: number;
  total_questions: number;
  total_participants: number;
  completed_participants: number;
  completion_rate: number;
}

export interface BimbelOverviewItem {
  id: string;
  name: string;
  slug: string;
  status: string;
  subscription_price: number;
  subscription_expires_at?: string | null;
  students_count: number;
  max_students: number;
  student_quota_usage: number;
  teachers_count?: number;
  max_teachers?: number;
  max_tentors?: number;
  tentors_count?: number;
  teacher_quota_usage?: number;
  tentor_quota_usage?: number;
  programs_count: number;
  exams_count: number;
  owners?: Array<{ name: string; email?: string }>;
}

export interface AdminDashboardData {
  summary: AdminSummary;
  bimbels_overview: BimbelOverviewItem[];
  monthly_growth: MonthlyGrowthItem[];
}

export interface TentorSummary {
  assigned_moduls_count: number;
  total_question_banks: number;
  total_questions: number;
  pending_essay_grading_count: number;
  upcoming_exams_count: number;
  average_score: number;
}

export interface PendingGradingExam {
  exam_id: string;
  program_id?: string;
  modul_id?: string;
  title: string;
  modul_name: string;
  program_name: string;
  pending_count: number;
  finish_time: string | null;
}

export interface UpcomingTentorExam {
  id: string;
  title: string;
  modul_name: string;
  program_name: string;
  start_time: string | null;
  finish_time: string | null;
  token_exam: string | null;
  duration: number;
  student_count: number;
  status: string;
}

export interface ScoreDistributionItem {
  label: string;
  count: number;
  color: string;
}

export interface RemedialStudentItem {
  id: string;
  exam_id: string;
  student_name: string;
  student_phone: string;
  exam_title: string;
  modul_name: string;
  score: number;
  finished_at: string | null;
}

export interface TentorDashboardData {
  summary: TentorSummary;
  pending_gradings: PendingGradingExam[];
  upcoming_exams: UpcomingTentorExam[];
  score_distribution: ScoreDistributionItem[];
  remedial_students: RemedialStudentItem[];
}

export interface DashboardStatsResponse {
  primary_role: 'admin' | 'owner' | 'tentor' | 'student';
  is_admin: boolean;
  is_owner: boolean;
    is_tentor?: boolean;
  admin?: AdminDashboardData;
  platform?: {
    total_bimbels: number;
    active_bimbels: number;
    inactive_bimbels?: number;
    total_subscription_revenue?: number;
  };
  owner?: OwnerDashboardData;
    tentor?: TentorDashboardData;
}

export type TeacherDashboardData = TentorDashboardData;
export type TeacherSummary = TentorSummary;
export type UpcomingTeacherExam = UpcomingTentorExam;
