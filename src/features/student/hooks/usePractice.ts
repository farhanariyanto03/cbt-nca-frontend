import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPracticeQuestionBanks,
  startPracticeSession,
  getPracticeSessionById,
  checkPracticeAnswer,
  finishPracticeSession,
  getPracticeHistory,
  getPracticeLeaderboard,
} from "../services/practice.service";
import type {
  StudentPracticeQuestionBank,
  StudentPracticeSessionDetail,
  StudentPracticeAnswerItem,
  StartPracticePayload,
  CheckPracticeAnswerPayload,
  PracticeHistoryResponse,
  PracticeLeaderboardEntry,
  PracticeLeaderboardParams,
} from "../types/practice.types";

export const PRACTICE_QUERY_KEY = ["student-practices"];

export function usePracticeModuls(programId?: string) {
  return useQuery<StudentPracticeQuestionBank[]>({
    queryKey: [...PRACTICE_QUERY_KEY, "moduls", programId],
    queryFn: () => getPracticeQuestionBanks(programId),
  });
}

export const usePracticeQuestionBanks = usePracticeModuls;

export function usePracticeSession(practiceId: string | null | undefined) {
  return useQuery<StudentPracticeSessionDetail>({
    queryKey: [...PRACTICE_QUERY_KEY, "session", practiceId],
    queryFn: () =>
      practiceId
        ? getPracticeSessionById(practiceId)
        : Promise.reject("Practice ID is required"),
    enabled: Boolean(practiceId),
    refetchOnWindowFocus: false,
  });
}

export function useStartPractice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: StartPracticePayload) =>
      startPracticeSession(payload),
    onSuccess: (data) => {
      // Invalidate question banks list to update ongoing state
      queryClient.invalidateQueries({
        queryKey: [...PRACTICE_QUERY_KEY, "question-banks"],
      });
      // Set query data for this practice session
      queryClient.setQueryData(
        [...PRACTICE_QUERY_KEY, "session", data.practice.id],
        data
      );
    },
  });
}

export function useCheckAnswer(practiceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CheckPracticeAnswerPayload) =>
      checkPracticeAnswer(practiceId, payload),
    onSuccess: (updatedAnswer) => {
      // Optimistically or directly update the active session answers
      queryClient.setQueryData<StudentPracticeSessionDetail>(
        [...PRACTICE_QUERY_KEY, "session", practiceId],
        (old: StudentPracticeSessionDetail | undefined) => {
          if (!old) return old;

          const updatedAnswers = old.answers.map((ans: StudentPracticeAnswerItem) =>
            ans.id === updatedAnswer.id ? updatedAnswer : ans
          );

          const answeredCount = updatedAnswers.filter(
            (a: StudentPracticeAnswerItem) => a.is_answered
          ).length;
          const correctCount = updatedAnswers.filter(
            (a: StudentPracticeAnswerItem) => a.is_correct === true
          ).length;
          const wrongCount = updatedAnswers.filter(
            (a: StudentPracticeAnswerItem) => a.is_answered && a.is_correct === false
          ).length;
          const totalQuestions = old.total_questions;
          const currentScore =
            totalQuestions > 0
              ? Math.round((correctCount / totalQuestions) * 100 * 100) / 100
              : 0;
          const totalPoints = updatedAnswers.reduce(
            (sum: number, a: StudentPracticeAnswerItem) => sum + (a.points ?? 0),
            0
          );

          return {
            ...old,
            answered_count: answeredCount,
            correct_count: correctCount,
            wrong_count: wrongCount,
            score: currentScore,
            points: totalPoints,
            practice: {
              ...old.practice,
              answered_count: answeredCount,
              correct_count: correctCount,
              wrong_count: wrongCount,
              score: currentScore,
              points: totalPoints,
            },
            answers: updatedAnswers,
          };
        }
      );
    },
  });
}

export function useFinishPractice(practiceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => finishPracticeSession(practiceId),
    onSuccess: (data) => {
      queryClient.setQueryData(
        [...PRACTICE_QUERY_KEY, "session", practiceId],
        data
      );
      queryClient.invalidateQueries({
        queryKey: [...PRACTICE_QUERY_KEY, "question-banks"],
      });
      queryClient.invalidateQueries({
        queryKey: [...PRACTICE_QUERY_KEY, "history"],
      });
      queryClient.invalidateQueries({
        queryKey: [...PRACTICE_QUERY_KEY, "leaderboard"],
      });
    },
  });
}

export function usePracticeHistory(params?: {
  question_bank_id?: string;
  page?: number;
}) {
  return useQuery<PracticeHistoryResponse>({
    queryKey: [...PRACTICE_QUERY_KEY, "history", params],
    queryFn: () => getPracticeHistory(params),
  });
}

export function usePracticeLeaderboard(
  params?: PracticeLeaderboardParams,
  enabled = true
) {
  return useQuery<PracticeLeaderboardEntry[]>({
    queryKey: [...PRACTICE_QUERY_KEY, "leaderboard", params],
    queryFn: () => getPracticeLeaderboard(params),
    enabled,
  });
}
