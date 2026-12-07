import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAvailableStudents,
  syncExamStudents,
  getExamStudents,
} from "../services/exam-student.service";
import type {
  SyncExamStudentsPayload,
  ExamStudentQueryParams,
  ExamAvailableStudentsResponse,
} from "../types/exam-student.types";

export const EXAM_STUDENT_QUERY_KEY = ["exam-students"];

export function useAvailableStudents(
  examId: string | undefined | null,
  params?: ExamStudentQueryParams
) {
  return useQuery<ExamAvailableStudentsResponse>({
    queryKey: [...EXAM_STUDENT_QUERY_KEY, "available-students", examId, params],
    queryFn: () =>
      examId
        ? getAvailableStudents(examId, params)
        : Promise.reject("Exam ID is required"),
    enabled: Boolean(examId),
  });
}

export function useExamStudents(
  examId: string | undefined | null,
  params?: ExamStudentQueryParams
) {
  return useQuery<ExamAvailableStudentsResponse>({
    queryKey: [...EXAM_STUDENT_QUERY_KEY, "assigned-students", examId, params],
    queryFn: () =>
      examId ? getExamStudents(examId, params) : Promise.reject("Exam ID is required"),
    enabled: Boolean(examId),
  });
}

export function useSyncExamStudents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      examId,
      payload,
    }: {
      examId: string;
      payload: SyncExamStudentsPayload;
    }) => syncExamStudents(examId, payload),
    onSuccess: (_, { examId }) => {
      queryClient.invalidateQueries({
        queryKey: [...EXAM_STUDENT_QUERY_KEY, "available-students", examId],
      });
      queryClient.invalidateQueries({
        queryKey: [...EXAM_STUDENT_QUERY_KEY, "assigned-students", examId],
      });
      queryClient.invalidateQueries({
        queryKey: ["exams"],
      });
    },
  });
}
