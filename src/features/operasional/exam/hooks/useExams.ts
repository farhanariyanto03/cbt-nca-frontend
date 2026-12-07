import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  getAvailableQuestionBanks,
  getExamQuestions,
  startExam,
  getStudentExamSession,
  saveStudentAnswer,
  toggleStudentAnswerDoubtful,
  finishStudentExam,
  getExamLeaderboard,
} from "../services/exam.service";
import type {
  CreateExamPayload,
  UpdateExamPayload,
  ExamQueryParams,
  SaveStudentAnswerPayload,
  AvailableQuestionBanksResponse,
  ExamQuestionsResponse,
  StudentExamSessionResponse,
} from "../types/exam.type";

export const EXAM_QUERY_KEY = ["exams"];

export function useExams(params?: ExamQueryParams) {
  return useQuery({
    queryKey: [...EXAM_QUERY_KEY, params],
    queryFn: () => getAllExams(params),
  });
}

export function useExamById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...EXAM_QUERY_KEY, id],
    queryFn: () => (id ? getExamById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useExamById as useExam };

export function useAvailableQuestionBanks(examId: string | undefined | null) {
  return useQuery<AvailableQuestionBanksResponse>({
    queryKey: [...EXAM_QUERY_KEY, examId, "available-question-banks"],
    queryFn: () =>
      examId ? getAvailableQuestionBanks(examId) : Promise.reject("Exam ID required"),
    enabled: Boolean(examId),
  });
}

export function useExamQuestions(examId: string | undefined | null) {
  return useQuery<ExamQuestionsResponse>({
    queryKey: [...EXAM_QUERY_KEY, examId, "questions"],
    queryFn: () =>
      examId ? getExamQuestions(examId) : Promise.reject("Exam ID required"),
    enabled: Boolean(examId),
  });
}

export function useStartExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: { token?: string } }) =>
      startExam(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAM_QUERY_KEY });
    },
  });
}

export function useCreateExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateExamPayload) => createExam(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAM_QUERY_KEY });
    },
  });
}

export function useUpdateExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateExamPayload }) =>
      updateExam(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAM_QUERY_KEY });
    },
  });
}

export function useDeleteExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteExam(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXAM_QUERY_KEY });
    },
  });
}

// CBT STUDENT SESSION HOOKS
export function useStudentExamSession(examId: string | undefined | null) {
  return useQuery<StudentExamSessionResponse>({
    queryKey: [...EXAM_QUERY_KEY, examId, "student-session"],
    queryFn: () =>
      examId ? getStudentExamSession(examId) : Promise.reject("Exam ID required"),
    enabled: Boolean(examId),
    refetchOnWindowFocus: false,
  });
}

export function useSaveStudentAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      examId,
      payload,
    }: {
      examId: string;
      payload: SaveStudentAnswerPayload;
    }) => saveStudentAnswer(examId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...EXAM_QUERY_KEY, variables.examId, "student-session"],
      });
    },
  });
}

export function useToggleDoubtful() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      examId,
      answerId,
    }: {
      examId: string;
      answerId: string;
    }) => toggleStudentAnswerDoubtful(examId, answerId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...EXAM_QUERY_KEY, variables.examId, "student-session"],
      });
    },
  });
}

export function useFinishStudentExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => finishStudentExam(examId),
    onSuccess: (_, examId) => {
      queryClient.invalidateQueries({
        queryKey: [...EXAM_QUERY_KEY, examId],
      });
    },
  });
}



export function useExamLeaderboard(examId: string | undefined | null) {
  return useQuery({
    queryKey: [...EXAM_QUERY_KEY, examId, "leaderboard"],
    queryFn: () => (examId ? getExamLeaderboard(examId) : Promise.reject("Exam ID required")),
    enabled: Boolean(examId),
  });
}
