import type {
  PaginatedMeta,
  PaginatedResponse,
  PaginationParams,
} from "@/types/paginate.type";
import type { BankAccount } from "@/features/administration/bank-account/types/bank-account.types";

export type CashFlowType = "in" | "out";

export interface CashFlowCreator {
  id: string;
  name: string;
  email?: string;
}

export interface CashFlow {
  id: string;
  bimbel_id: string;
  bimbel_bank_account_id?: string | null;
  type: CashFlowType;
  category: string;
  amount: number;
  transaction_date: string;
  reference_type?: string | null;
  reference_id?: string | null;
  description: string;
  notes?: string | null;
  proof_file?: string | null;
  created_by?: string | null;
  bank_account?: BankAccount | null;
  creator?: CashFlowCreator | null;
  reference?: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface CashFlowSummary {
  total_in: number;
  total_out: number;
  net_cash_flow: number;
}

export interface CashFlowAccountSummaryItem {
  id: string;
  bimbel_id?: string;
  type?: "transfer" | "cash";
  bank_name: string;
  account_number?: string | null;
  account_holder_name: string;
  is_active?: boolean;
  notes?: string | null;
  bimbel?: {
    id: string;
    name: string;
  } | null;
  total_in: number;
  total_out: number;
  balance: number;
  transactions_count: number;
}

export interface CashFlowAccountsSummaryResponse {
  accounts: CashFlowAccountSummaryItem[];
  cash: CashFlowAccountSummaryItem;
}

export type { PaginatedMeta as CashFlowMeta, PaginatedResponse, PaginationParams };

export interface CashFlowApiResponse<T = CashFlow> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CashFlowPayload {
  bimbel_id?: string;
  bimbel_bank_account_id?: string | null;
  type: CashFlowType;
  category: string;
  amount: number;
  transaction_date?: string | null;
  description: string;
  notes?: string | null;
  proof_file?: string | null;
}

export interface CashFlowQueryParams {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  bimbel_bank_account_id?: string;
  type?: CashFlowType;
  category?: string;
  date?: string;
  start_date?: string;
  end_date?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}

export const CASH_FLOW_CATEGORIES_IN: { value: string; label: string }[] = [
  { value: "tuition_fee", label: "Uang SPP / Biaya Les Siswa" },
  { value: "registration_fee", label: "Biaya Pendaftaran / Formulir" },
  { value: "book_material", label: "Penjualan Buku / Modul" },
  { value: "grant_donation", label: "Hibah / Donasi / Modal" },
  { value: "other_income", label: "Lain-lain" },
];

export const CASH_FLOW_CATEGORIES_OUT: { value: string; label: string }[] = [
  { value: "salary", label: "Gaji Pengajar / Karyawan" },
  { value: "rent", label: "Sewa Gedung / Ruangan" },
  { value: "operational", label: "Operasional Harian Bimbel" },
  { value: "utilities", label: "Listrik, Air & Internet" },
  { value: "equipment", label: "Peralatan & Perlengkapan Belajar" },
  { value: "marketing", label: "Promosi, Iklan & Brosur" },
  { value: "tax", label: "Pajak & Biaya Administrasi Bank" },
  { value: "maintenance", label: "Pemeliharaan & Perbaikan Sarana" },
  { value: "other_expense", label: "Pengeluaran Lain-lain" },
];

export const getCategoryLabel = (category: string): string => {
  const foundIn = CASH_FLOW_CATEGORIES_IN.find((c) => c.value === category);
  if (foundIn) return foundIn.label;

  const foundOut = CASH_FLOW_CATEGORIES_OUT.find((c) => c.value === category);
  if (foundOut) return foundOut.label;

  return category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
};
