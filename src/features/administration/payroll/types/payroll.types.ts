import type { PaginatedMeta } from "@/types/paginate.type";
import type { Profile } from "@/features/master-data/profile/types/profile.types";

export type PayrollStatus = "draft" | "confirmed" | "paid";
export type PayrollPaymentMethod = "transfer" | "cash";
export type PayrollRateType = "hourly" | "per_session";

export interface PayrollItem {
  id: string;
  payroll_id: string;
  teaching_schedule_id?: string | null;
  teaching_journal_id?: string | null;
  teaching_date: string;
  start_time: string;
  end_time: string;
  title: string;
  program_name?: string | null;
  modul_name?: string | null;
  duration_minutes: number;
  duration_hours: number;
  rate_type?: PayrollRateType;
  hourly_rate: number;
  amount: number;
  created_at?: string | null;
}

export interface Payroll {
  id: string;
  bimbel_id?: string | null;
  tentor_id: string;
  payroll_number: string;
  period_start: string;
  period_end: string;
  total_sessions: number;
  total_hours: number;
  rate_type?: PayrollRateType;
  hourly_rate: number;
  teaching_honor: number;
  bonus_amount: number;
  bonus_notes?: string | null;
  deduction_amount: number;
  deduction_notes?: string | null;
  net_amount: number;
  status: PayrollStatus;
  payment_date?: string | null;
  payment_method: PayrollPaymentMethod;
  bimbel_bank_account_id?: string | null;
  payment_proof?: string | null;
  payment_proof_url?: string | null;
  notes?: string | null;
  tentor?: Profile | null;
  bank_account?: {
    id?: string;
    bank_name?: string;
    account_number?: string;
    account_holder?: string;
  } | null;
  items?: PayrollItem[];
  creator?: {
    id?: string;
    name?: string;
    email?: string;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PreviewPayrollParams {
  tentor_id: string;
  period_start: string;
  period_end: string;
  hourly_rate?: number;
  rate_type?: PayrollRateType;
}

export interface PreviewPayrollItem {
  teaching_schedule_id: string;
  teaching_journal_id: string;
  teaching_date: string;
  start_time: string;
  end_time: string;
  title: string;
  program_name?: string | null;
  modul_name?: string | null;
  duration_minutes: number;
  duration_hours: number;
  rate_type?: PayrollRateType;
  hourly_rate: number;
  amount: number;
}

export interface PreviewPayrollResult {
  tentor: {
    id: string;
    name: string;
    phone?: string | null;
    bank_name?: string | null;
    bank_account_number?: string | null;
    bank_account_holder?: string | null;
    hourly_rate: number;
  };
  period_start: string;
  period_end: string;
  rate_type?: PayrollRateType;
  total_sessions: number;
  total_hours: number;
  hourly_rate: number;
  teaching_honor: number;
  items: PreviewPayrollItem[];
}

export interface GeneratePayrollPayload {
  tentor_id: string;
  period_start: string;
  period_end: string;
  rate_type?: PayrollRateType;
  hourly_rate?: number;
  bonus_amount?: number;
  bonus_notes?: string | null;
  deduction_amount?: number;
  deduction_notes?: string | null;
  notes?: string | null;
}

export interface UpdatePayrollPayload {
  rate_type?: PayrollRateType;
  hourly_rate?: number;
  bonus_amount?: number;
  bonus_notes?: string | null;
  deduction_amount?: number;
  deduction_notes?: string | null;
  notes?: string | null;
}

export interface PayPayrollPayload {
  payment_method: PayrollPaymentMethod;
  bimbel_bank_account_id?: string | null;
  payment_date?: string | null;
  payment_proof?: File | null;
  notes?: string | null;
}

export interface PayrollQueryParams {
  bimbel_id?: string;
  tentor_id?: string;
  status?: PayrollStatus;
  search?: string;
  page?: number;
  per_page?: number;
  all?: boolean;
  sort_by?: string;
  order_by?: "asc" | "desc";
}

export interface PayrollApiResponse<T = Payroll> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

