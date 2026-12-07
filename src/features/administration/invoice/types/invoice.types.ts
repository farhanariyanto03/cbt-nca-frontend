import type {
  PaginatedMeta,
  PaginatedResponse,
  PaginationParams,
} from "@/types/paginate.type";

export type InvoiceStatus = "unpaid" | "pending" | "paid" | "overdue" | "cancelled";
export type PaymentStatus = "pending" | "approved" | "rejected";
export type PaymentMethod = "manual_transfer" | "cash";

export interface Payment {
  id: string;
  invoice_id: string;
  bimbel_bank_account_id?: string | null;
  payment_method: PaymentMethod;
  paid_amount: number;
  proof_file?: string | null;
  proof_file_url?: string | null;
  bank_sender?: string | null;
  account_sender_name?: string | null;
  payment_date: string;
  status: PaymentStatus;
  rejection_reason?: string | null;
  verified_by?: string | null;
  verified_at?: string | null;
  notes?: string | null;
  bank_account?: {
    id: string;
    bank_name: string;
    account_number: string;
    account_holder_name: string;
  } | null;
  verified_by_user?: {
    id: string;
    name: string;
    email: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  bimbel_id: string;
  profile_id: string;
  program_id?: string | null;
  invoice_number: string;
  title: string;
  billing_period?: string | null;
  amount: number;
  discount: number;
  total_amount: number;
  due_date: string;
  status: InvoiceStatus;
  paid_at?: string | null;
  notes?: string | null;
  profile?: {
    id: string;
    name: string;
    phone?: string | null;
    user?: {
      id: string;
      email: string;
    } | null;
  } | null;
  student?: {
    id: string;
    name: string;
  } | null;
  program?: {
    id: string;
    name: string;
  } | null;
  bimbel?: {
    id: string;
    name: string;
    slug?: string;
  } | null;
  payments?: Payment[];
  latest_payment?: Payment | null;
  created_at: string;
  updated_at: string;
}

export type { PaginatedMeta as InvoiceMeta, PaginatedResponse, PaginationParams };

export interface InvoiceApiResponse<T = Invoice> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface InvoiceStats {
  total_invoices: number;
  unpaid_count: number;
  pending_count: number;
  paid_count: number;
  overdue_count: number;
  total_amount_billed: number;
  total_amount_paid: number;
  total_amount_pending: number;
  total_amount_unpaid: number;
}

export interface InvoiceQueryParams {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string | null;
  status?: InvoiceStatus;
  billing_period?: string;
  profile_id?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

export interface CreateInvoicePayload {
  profile_id: string;
  program_id?: string | null;
  title: string;
  billing_period?: string | null;
  amount: number;
  discount?: number;
  due_date: string;
  notes?: string | null;
}

export type UpdateInvoicePayload = Partial<CreateInvoicePayload> & {
  status?: InvoiceStatus;
};

export interface GenerateMonthlyInvoicePayload {
  billing_period: string; // e.g. "2026-10"
  due_date: string; // e.g. "2026-10-25"
  title_prefix?: string;
  use_program_price?: boolean;
  fallback_amount?: number;
  program_id?: string;
  merge_programs?: boolean;
  mode?: "combined" | "separate";
}

export interface GenerateMonthlyResult {
  billing_period: string;
  month_name: string;
  created_count: number;
  skipped_count: number;
  mode?: "combined" | "separate";
}

export interface SubmitPaymentPayload {
  invoice_id: string;
  bimbel_bank_account_id?: string;
  payment_method?: PaymentMethod;
  paid_amount: number;
  proof_file?: File | null;
  bank_sender?: string;
  account_sender_name?: string;
  payment_date?: string;
  notes?: string;
}

export interface RecordCashPaymentPayload {
  invoice_id: string;
  bimbel_bank_account_id?: string;
  paid_amount?: number;
  payment_date?: string;
  notes?: string;
}

export interface VerifyPaymentPayload {
  status: "approved" | "rejected";
  rejection_reason?: string;
}
