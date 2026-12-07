import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCashFlow,
  deleteCashFlow,
  getAllCashFlows,
  getCashFlowById,
  getCashFlowSummary,
  getCashFlowAccountsSummary,
  updateCashFlow,
} from "../services/cash-flow.service";
import type {
  CashFlowPayload,
  CashFlowQueryParams,
} from "../types/cash-flow.types";

export const CASH_FLOW_QUERY_KEY = ["cash-flows"];
export const CASH_FLOW_SUMMARY_KEY = ["cash-flows", "summary"];
export const CASH_FLOW_ACCOUNTS_SUMMARY_KEY = ["cash-flows", "accounts-summary"];

export function useCashFlows(params?: CashFlowQueryParams) {
  return useQuery({
    queryKey: [...CASH_FLOW_QUERY_KEY, params],
    queryFn: () => getAllCashFlows(params),
  });
}

export function useCashFlowSummary(params?: { bimbel_bank_account_id?: string; bimbel_id?: string }) {
  return useQuery({
    queryKey: [...CASH_FLOW_SUMMARY_KEY, params],
    queryFn: () => getCashFlowSummary(params),
  });
}

export function useCashFlowAccountsSummary(params?: { bimbel_id?: string }) {
  return useQuery({
    queryKey: [...CASH_FLOW_ACCOUNTS_SUMMARY_KEY, params],
    queryFn: () => getCashFlowAccountsSummary(params),
  });
}

export function useCashFlowById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...CASH_FLOW_QUERY_KEY, id],
    queryFn: () => (id ? getCashFlowById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useCashFlowById as useCashFlow };

export function useCreateCashFlow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CashFlowPayload) => createCashFlow(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CASH_FLOW_QUERY_KEY });
    },
  });
}

export function useUpdateCashFlow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CashFlowPayload;
    }) => updateCashFlow(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CASH_FLOW_QUERY_KEY });
    },
  });
}

export function useDeleteCashFlow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCashFlow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CASH_FLOW_QUERY_KEY });
    },
  });
}
