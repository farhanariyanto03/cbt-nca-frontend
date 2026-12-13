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

export interface CashFlowTrendItem {
  month: string;
  total_in: number;
  total_out: number;
  net: number;
}

export interface CashFlowDashboardSummary {
  total_in: number;
  total_out: number;
  net_cash_flow: number;
}

export interface OwnerDashboardData {
  selected_year?: number;
  summary: OwnerSummary;
  monthly_growth: MonthlyGrowthItem[];
  program_distribution: ProgramDistributionItem[];
  live_exams: LiveExamItem[];
  question_capacity: QuestionCapacity;
  cash_flow_trend?: CashFlowTrendItem[];
  cash_flow_summary?: CashFlowDashboardSummary;
  pending_payments_count?: number;
  pending_payments_amount?: number;
}

export interface AdminSummary {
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

export interface AdminDashboardData {
  selected_year?: number;
  summary: AdminSummary;
  monthly_growth: MonthlyGrowthItem[];
  cash_flow_trend?: CashFlowTrendItem[];
  cash_flow_summary?: CashFlowDashboardSummary;
  pending_payments_count?: number;
  pending_payments_amount?: number;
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
  owner?: OwnerDashboardData;
  tentor?: TentorDashboardData;
}

export type TeacherDashboardData = TentorDashboardData;
export type TeacherSummary = TentorSummary;
export type UpcomingTeacherExam = UpcomingTentorExam;
