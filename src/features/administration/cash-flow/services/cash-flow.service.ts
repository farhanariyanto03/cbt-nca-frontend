import { api } from "@/lib/axios";
import type {
  CashFlow,
  CashFlowApiResponse,
  CashFlowPayload,
  CashFlowQueryParams,
  CashFlowSummary,
} from "../types/cash-flow.types";

// GET ALL CASH FLOW TRANSACTIONS
export const getAllCashFlows = async (
  params?: CashFlowQueryParams
): Promise<CashFlowApiResponse<CashFlow[]>> => {
  const response = await api.get("/cash-flows", { params });
  return response.data;
};

// GET CASH FLOW SUMMARY (TOTAL IN, TOTAL OUT, NET)
export const getCashFlowSummary = async (
  params?: { bimbel_bank_account_id?: string; bimbel_id?: string }
): Promise<CashFlowApiResponse<CashFlowSummary>> => {
  const response = await api.get("/cash-flows/summary", { params });
  return response.data;
};

// GET CASH FLOW ACCOUNTS SUMMARY (BALANCE & STATS PER BANK ACCOUNT)
export const getCashFlowAccountsSummary = async (
  params?: { bimbel_id?: string }
): Promise<CashFlowApiResponse<{
  accounts: import("../types/cash-flow.types").CashFlowAccountSummaryItem[];
  cash: import("../types/cash-flow.types").CashFlowAccountSummaryItem;
}>> => {
  const response = await api.get("/cash-flows/accounts-summary", { params });
  return response.data;
};

// GET CASH FLOW ENTRY BY ID
export const getCashFlowById = async (
  id: string
): Promise<CashFlowApiResponse<CashFlow>> => {
  const response = await api.get(`/cash-flows/${id}`);
  return response.data;
};

// CREATE CASH FLOW ENTRY
export const createCashFlow = async (
  payload: CashFlowPayload
): Promise<CashFlowApiResponse<CashFlow>> => {
  const response = await api.post("/cash-flows", payload);
  return response.data;
};

// UPDATE CASH FLOW ENTRY
export const updateCashFlow = async (
  id: string,
  payload: CashFlowPayload
): Promise<CashFlowApiResponse<CashFlow>> => {
  const response = await api.put(`/cash-flows/${id}`, payload);
  return response.data;
};

// DELETE CASH FLOW ENTRY
export const deleteCashFlow = async (
  id: string
): Promise<CashFlowApiResponse<{ id?: string } | null>> => {
  const response = await api.delete(`/cash-flows/${id}`);
  return response.data;
};
