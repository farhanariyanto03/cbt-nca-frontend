import type {
  PaginatedMeta,
  PaginatedResponse,
  PaginationParams,
} from "@/types/paginate.type";

export type BankAccountType = "transfer" | "cash";

export interface BankAccount {
  id: string;
  bimbel_id: string;
  type?: BankAccountType;
  bank_name: string;
  account_number: string | null;
  account_holder_name: string;
  is_active: boolean;
  notes?: string | null;
  bimbel?: {
    id: string;
    name: string;
    slug?: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export type { PaginatedMeta as BankAccountMeta, PaginatedResponse, PaginationParams };

export interface BankAccountApiResponse<T = BankAccount> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface BankAccountPayload {
  bimbel_id?: string;
  type?: BankAccountType;
  bank_name: string;
  account_number?: string | null;
  account_holder_name: string;
  is_active: boolean;
  notes?: string | null;
}

export interface BankAccountQueryParams {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  bimbel_id?: string;
  type?: BankAccountType;
  is_active?: boolean | number;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
}
