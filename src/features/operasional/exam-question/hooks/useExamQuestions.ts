import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAvailableQuestionBanks,
  syncExamQuestionBanks,
} from "../services/exam-question.service";
import type {
  AvailableQuestionBanksResponse,
  SyncExamQuestionBanksPayload,
} from "../types/exam-question.types";

export const EXAM_QUESTION_QUERY_KEY = ["exam-questions"];

export function useAvailableQuestionBanks(examId: string | undefined | null) {
  return useQuery<AvailableQuestionBanksResponse>({
    queryKey: [...EXAM_QUESTION_QUERY_KEY, "available-banks", examId],
    queryFn: () =>
      examId ? getAvailableQuestionBanks(examId) : Promise.reject(new Error("Exam ID required")),
    enabled: Boolean(examId),
  });
}

export function useSyncExamQuestionBanks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      examId,
      payload,
    }: {
      examId: string;
      payload: SyncExamQuestionBanksPayload;
    }) => syncExamQuestionBanks(examId, payload),
    onSuccess: (_, { examId }) => {
      queryClient.invalidateQueries({
        queryKey: [...EXAM_QUESTION_QUERY_KEY, "available-banks", examId],
      });
      queryClient.invalidateQueries({
        queryKey: ["exams"],
      });
    },
  });
}

