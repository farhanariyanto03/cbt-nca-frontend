import { api } from "@/lib/axios";
import type {
  AvailableQuestionBanksResponse,
  SyncExamQuestionBanksPayload,
  SyncExamQuestionBanksResponse,
} from "../types/exam-question.types";

/**
 * Get available question banks for a specific exam
 * GET /exams/{examId}/available-question-banks
 */
export const getAvailableQuestionBanks = async (
  examId: string
): Promise<AvailableQuestionBanksResponse> => {
  const response = await api.get(`/exams/${examId}/available-question-banks`);
  return response.data;
};

/**
 * Attach / Sync question banks and question weights to an exam
 * POST /exams/{examId}/question-banks
 */
export const syncExamQuestionBanks = async (
  examId: string,
  payload: SyncExamQuestionBanksPayload
): Promise<SyncExamQuestionBanksResponse> => {
  const response = await api.post(`/exams/${examId}/question-banks`, payload);
  return response.data;
};

export const examQuestionService = {
  getAvailableQuestionBanks,
  syncExamQuestionBanks,
};

