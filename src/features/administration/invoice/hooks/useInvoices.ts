import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAllInvoices,
  getInvoiceStats,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  generateMonthlyInvoices,
  submitPayment,
  recordCashPayment,
  verifyPayment,
} from "../services/invoice.service";
import type {
  InvoiceQueryParams,
  CreateInvoicePayload,
  UpdateInvoicePayload,
  GenerateMonthlyInvoicePayload,
  SubmitPaymentPayload,
  RecordCashPaymentPayload,
  VerifyPaymentPayload,
} from "../types/invoice.types";

export const INVOICE_QUERY_KEY = ["invoices"];
export const INVOICE_STATS_QUERY_KEY = ["invoices", "stats"];

export function useInvoices(
  params?: InvoiceQueryParams,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: [...INVOICE_QUERY_KEY, params],
    queryFn: () => getAllInvoices(params),
    enabled: options?.enabled ?? true,
  });
}

export function useInvoiceStats(billing_period?: string) {
  return useQuery({
    queryKey: [...INVOICE_STATS_QUERY_KEY, billing_period],
    queryFn: () => getInvoiceStats(billing_period),
  });
}

export function useInvoiceById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...INVOICE_QUERY_KEY, id],
    queryFn: () => (id ? getInvoiceById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useInvoiceById as useInvoice };

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInvoicePayload) => createInvoice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateInvoicePayload }) =>
      updateInvoice(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useGenerateMonthlyInvoices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: GenerateMonthlyInvoicePayload) =>
      generateMonthlyInvoices(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useSubmitPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitPaymentPayload) => submitPayment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useRecordCashPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecordCashPaymentPayload) => recordCashPayment(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: VerifyPaymentPayload }) =>
      verifyPayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEY });
    },
  });
}
