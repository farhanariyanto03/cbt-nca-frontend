import { api } from "@/lib/axios";
import type {
  BankAccount,
  BankAccountApiResponse,
  BankAccountPayload,
  BankAccountQueryParams,
} from "../types/bank-account.types";

// GET ALL BANK ACCOUNTS
export const getAllBankAccounts = async (
  params?: BankAccountQueryParams
): Promise<BankAccountApiResponse<BankAccount[]>> => {
  const response = await api.get("/bank-accounts", { params });
  return response.data;
};

// Alias for backward compatibility
export const getAllBankAccount = getAllBankAccounts;

// GET BANK ACCOUNT BY ID
export const getBankAccountById = async (
  id: string
): Promise<BankAccountApiResponse<BankAccount>> => {
  const response = await api.get(`/bank-accounts/${id}`);
  return response.data;
};

// CREATE BANK ACCOUNT
export const createBankAccount = async (
  payload: BankAccountPayload
): Promise<BankAccountApiResponse<BankAccount>> => {
  const response = await api.post("/bank-accounts", payload);
  return response.data;
};

// UPDATE BANK ACCOUNT
export const updateBankAccount = async (
  id: string,
  payload: BankAccountPayload
): Promise<BankAccountApiResponse<BankAccount>> => {
  const response = await api.put(`/bank-accounts/${id}`, payload);
  return response.data;
};

// DELETE BANK ACCOUNT
export const deleteBankAccount = async (
  id: string
): Promise<BankAccountApiResponse<{ id?: string } | null>> => {
  const response = await api.delete(`/bank-accounts/${id}`);
  return response.data;
};
