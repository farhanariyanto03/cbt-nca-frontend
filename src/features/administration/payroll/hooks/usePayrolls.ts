import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllPayrolls,
  getPayrollById,
  getPayrollPreview,
  generatePayroll,
  updatePayroll,
  payPayroll,
  deletePayroll,
} from "../services/payroll.service";
import type {
  PayrollQueryParams,
  PreviewPayrollParams,
  GeneratePayrollPayload,
  UpdatePayrollPayload,
  PayPayrollPayload,
} from "../types/payroll.types";

export const PAYROLLS_QUERY_KEY = ["payrolls"];
export const CASH_FLOW_QUERY_KEY = ["cash-flow"];

export function usePayrolls(params?: PayrollQueryParams) {
  return useQuery({
    queryKey: [...PAYROLLS_QUERY_KEY, params],
    queryFn: () => getAllPayrolls(params),
  });
}

export function usePayrollById(id?: string | null) {
  return useQuery({
    queryKey: [...PAYROLLS_QUERY_KEY, id],
    queryFn: () => (id ? getPayrollById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export function usePayrollPreview(params?: PreviewPayrollParams | null) {
  return useQuery({
    queryKey: [...PAYROLLS_QUERY_KEY, "preview", params],
    queryFn: () => (params ? getPayrollPreview(params) : Promise.reject("Params required")),
    enabled: Boolean(params && params.tentor_id && params.period_start && params.period_end),
  });
}

export function useGeneratePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GeneratePayrollPayload) => generatePayroll(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAYROLLS_QUERY_KEY });
    },
  });
}

export function useUpdatePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePayrollPayload }) =>
      updatePayroll(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PAYROLLS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...PAYROLLS_QUERY_KEY, variables.id] });
    },
  });
}

export function usePayPayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PayPayrollPayload }) =>
      payPayroll(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: PAYROLLS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...PAYROLLS_QUERY_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: CASH_FLOW_QUERY_KEY });
    },
  });
}

export function useDeletePayroll() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePayroll(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: PAYROLLS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...PAYROLLS_QUERY_KEY, id] });
      queryClient.invalidateQueries({ queryKey: CASH_FLOW_QUERY_KEY });
    },
  });
}

