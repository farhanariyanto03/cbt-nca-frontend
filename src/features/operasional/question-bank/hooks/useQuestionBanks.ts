import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllQuestionBanks,
  getQuestionBankById,
  createQuestionBank,
  updateQuestionBank,
  updateQuestionBankStatus,
  updateQuestionBankPractice,
  deleteQuestionBank,
} from "../services/question-bank.service";
import type {
  CreateQuestionBankPayload,
  UpdateQuestionBankPayload,
  QuestionBankQueryParams,
} from "../types/question-bank.types";

export const QUESTION_BANK_QUERY_KEY = ["question-banks"];

export function useQuestionBanks(params?: QuestionBankQueryParams) {
  return useQuery({
    queryKey: [...QUESTION_BANK_QUERY_KEY, params],
    queryFn: () => getAllQuestionBanks(params),
  });
}

export function useQuestionBankById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...QUESTION_BANK_QUERY_KEY, id],
    queryFn: () => (id ? getQuestionBankById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useQuestionBankById as useQuestionBank };

export function useCreateQuestionBank() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuestionBankPayload) => createQuestionBank(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
    },
  });
}

export function useUpdateQuestionBank() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateQuestionBankPayload;
    }) => updateQuestionBank(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
    },
  });
}

export function useUpdateQuestionBankStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status?: "draft" | "public" | string;
    }) => updateQuestionBankStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
    },
  });
}

export function useUpdateQuestionBankPractice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      practice,
    }: {
      id: string;
      practice: boolean | number;
    }) => updateQuestionBankPractice(id, practice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
    },
  });
}

export function useDeleteQuestionBank() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteQuestionBank(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
    },
  });
}

// Re-export question hooks
export * from "./useQuestions";
