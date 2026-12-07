import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestions,
} from "../services/question.service";
import type {
  CreateQuestionPayload,
  UpdateQuestionPayload,
  ImportQuestionsPayload,
} from "../types/question.types";
import { QUESTION_BANK_QUERY_KEY } from "./useQuestionBanks";

export const QUESTION_QUERY_KEY = ["questions"];

export function useQuestionById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...QUESTION_QUERY_KEY, id],
    queryFn: () => (id ? getQuestionById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export function useCreateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuestionPayload) => createQuestion(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
      if (variables.question_bank_id) {
        queryClient.invalidateQueries({
          queryKey: [...QUESTION_BANK_QUERY_KEY, variables.question_bank_id],
        });
      }
    },
  });
}

export function useUpdateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateQuestionPayload;
    }) => updateQuestion(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUESTION_QUERY_KEY, variables.id] });
      if (variables.payload.question_bank_id) {
        queryClient.invalidateQueries({
          queryKey: [...QUESTION_BANK_QUERY_KEY, variables.payload.question_bank_id],
        });
      }
    },
  });
}

export function useDeleteQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; questionBankId?: string }) =>
      deleteQuestion(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
      if (variables.questionBankId) {
        queryClient.invalidateQueries({
          queryKey: [...QUESTION_BANK_QUERY_KEY, variables.questionBankId],
        });
      }
    },
  });
}

export function useImportQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ImportQuestionsPayload) => importQuestions(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: QUESTION_BANK_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: QUESTION_QUERY_KEY });
      if (variables.question_bank_id) {
        queryClient.invalidateQueries({
          queryKey: [...QUESTION_BANK_QUERY_KEY, variables.question_bank_id],
        });
      }
    },
  });
}

