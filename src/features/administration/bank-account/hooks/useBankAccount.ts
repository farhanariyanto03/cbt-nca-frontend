import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBankAccount,
  deleteBankAccount,
  getAllBankAccounts,
  getBankAccountById,
  updateBankAccount,
} from "../services/bank-account.service";
import type {
  BankAccountPayload,
  BankAccountQueryParams,
} from "../types/bank-account.types";

export const BANK_ACCOUNT_QUERY_KEY = ["bank-accounts"];

export function useBankAccounts(params?: BankAccountQueryParams) {
  return useQuery({
    queryKey: [...BANK_ACCOUNT_QUERY_KEY, params],
    queryFn: () => getAllBankAccounts(params),
  });
}

export function useBankAccountById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...BANK_ACCOUNT_QUERY_KEY, id],
    queryFn: () => (id ? getBankAccountById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useBankAccountById as useBankAccount };

export function useCreateBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BankAccountPayload) => createBankAccount(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANK_ACCOUNT_QUERY_KEY });
    },
  });
}

export function useUpdateBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
      data,
    }: {
      id: string;
      payload?: BankAccountPayload;
      data?: BankAccountPayload;
    }) => updateBankAccount(id, (payload || data)!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANK_ACCOUNT_QUERY_KEY });
    },
  });
}

export function useDeleteBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBankAccount(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANK_ACCOUNT_QUERY_KEY });
    },
  });
}
