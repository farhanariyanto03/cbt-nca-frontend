import { api } from "@/lib/axios";
import type {
  StudentPracticeQuestionBank,
  StudentPracticeSessionDetail,
  StudentPracticeAnswerItem,
  StartPracticePayload,
  CheckPracticeAnswerPayload,
  PracticeHistoryResponse,
  PracticeHistoryItem,
  PracticeLeaderboardEntry,
  PracticeLeaderboardParams,
} from "../types/practice.types";

/**
 * Fetch list of modules available for practice (with aggregated question banks)
 */
export async function getPracticeModuls(
  programId?: string
): Promise<StudentPracticeQuestionBank[]> {
  const response = await api.get<{
    success: boolean;
    data: StudentPracticeQuestionBank[];
    message: string;
  }>("student/practices/moduls", {
    params: programId ? { program_id: programId } : undefined,
  });
  return response.data.data;
}

// Alias for compatibility
export const getPracticeQuestionBanks = getPracticeModuls;

/**
 * Start or resume a practice session
 */
export async function startPracticeSession(
  payload: StartPracticePayload
): Promise<StudentPracticeSessionDetail> {
  const response = await api.post<{
    success: boolean;
    data: StudentPracticeSessionDetail;
    message: string;
  }>("student/practices/start", payload);
  return response.data.data;
}

/**
 * Get practice session details and questions
 */
export async function getPracticeSessionById(
  practiceId: string
): Promise<StudentPracticeSessionDetail> {
  const response = await api.get<{
    success: boolean;
    data: StudentPracticeSessionDetail;
    message: string;
  }>(`student/practices/${practiceId}`);
  return response.data.data;
}

/**
 * Check answer for a question in a practice session (instant feedback)
 */
export async function checkPracticeAnswer(
  practiceId: string,
  payload: CheckPracticeAnswerPayload
): Promise<StudentPracticeAnswerItem> {
  const response = await api.post<{
    success: boolean;
    data: StudentPracticeAnswerItem;
    message: string;
  }>(`student/practices/${practiceId}/check-answer`, payload);
  return response.data.data;
}

/**
 * Finish practice session and compute final score
 */
export async function finishPracticeSession(
  practiceId: string
): Promise<StudentPracticeSessionDetail> {
  const response = await api.post<{
    success: boolean;
    data: StudentPracticeSessionDetail;
    message: string;
  }>(`student/practices/${practiceId}/finish`);
  return response.data.data;
}

/**
 * Get student's practice history
 */
export async function getPracticeHistory(params?: {
  modul_id?: string;
  question_bank_id?: string;
  page?: number;
}): Promise<PracticeHistoryResponse> {
  const response = await api.get<{
    success: boolean;
    data: PracticeHistoryItem[];
    meta?: {
      current_page: number;
      last_page: number;
      per_page: number;
      total: number;
    };
    message: string;
  }>("student/practices/history", {
    params,
  });

  return {
    data: Array.isArray(response.data.data) ? response.data.data : [],
    meta: response.data.meta,
    current_page: response.data.meta?.current_page ?? 1,
    last_page: response.data.meta?.last_page ?? 1,
    total: response.data.meta?.total ?? (Array.isArray(response.data.data) ? response.data.data.length : 0),
    per_page: response.data.meta?.per_page ?? 15,
  };
}

/**
 * Get practice leaderboard (accumulated across all modules in a program or per module)
 */
export async function getPracticeLeaderboard(
  params?: PracticeLeaderboardParams
): Promise<PracticeLeaderboardEntry[]> {
  const response = await api.get<{
    success: boolean;
    data: PracticeLeaderboardEntry[];
    message: string;
  }>("student/practices/leaderboard", {
    params,
  });
  return Array.isArray(response.data.data) ? response.data.data : [];
}
