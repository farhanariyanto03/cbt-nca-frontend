import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getExamStudents,
  getExamStudentAnswers,
  gradeEssayAnswer,
  downloadExamResults,
  type RekapExamStudentQueryParams,
} from "../services/rekap.service";

export const rekapKeys = {
  all: ["rekap"] as const,
  examStudents: (examId: string, params?: RekapExamStudentQueryParams) =>
    [...rekapKeys.all, "exam-students", examId, params] as const,
  studentAnswers: (examStudentId: string) =>
    [...rekapKeys.all, "student-answers", examStudentId] as const,
};

export function useRekapExamStudents(
  examId: string | undefined,
  params?: RekapExamStudentQueryParams
) {
  return useQuery({
    queryKey: rekapKeys.examStudents(examId || "", params),
    queryFn: () => getExamStudents(examId!, params),
    enabled: Boolean(examId),
  });
}

export function useRekapStudentAnswers(examStudentId: string | null | undefined) {
  return useQuery({
    queryKey: rekapKeys.studentAnswers(examStudentId || ""),
    queryFn: () => getExamStudentAnswers(examStudentId!),
    enabled: Boolean(examStudentId),
  });
}

export function useGradeEssayAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      answerId,
      score,
      isCorrect,
    }: {
      answerId: string;
      score: number;
      isCorrect?: boolean;
    }) => gradeEssayAnswer(answerId, { score, is_correct: isCorrect }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rekapKeys.all });
      queryClient.invalidateQueries({ queryKey: ["exams"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useExportExamResults() {
  return useMutation({
    mutationFn: ({
      examId,
      defaultFileName,
    }: {
      examId: string;
      defaultFileName?: string;
    }) => downloadExamResults(examId, defaultFileName),
  });
}

