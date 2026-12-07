import { api } from "@/lib/axios";
import type {
  StudentExamAnswersResponse,
  ExamStudentListResponse,
} from "../types/rekap-student-answer.types";

export type RekapExamStudentQueryParams = {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  all?: boolean;
};

/**
 * Get list of students assigned to an exam with their submission/status/score
 * GET /exams/{examId}/students
 */
export const getExamStudents = async (
  examId: string,
  params?: RekapExamStudentQueryParams
): Promise<ExamStudentListResponse> => {
  const response = await api.get(`/exams/${examId}/students`, { params });
  return response.data;
};

/**
 * Get detailed answers of a student for an exam
 * GET /exam-students/{examStudentId}/answers
 */
export const getExamStudentAnswers = async (
  examStudentId: string
): Promise<StudentExamAnswersResponse> => {
  const response = await api.get(`/exam-students/${examStudentId}/answers`);
  return response.data;
};

/**
 * Grade student essay answer
 * PATCH /exam-student-answers/{answerId}/grade
 */
export const gradeEssayAnswer = async (
  answerId: string,
  payload: { score: number; is_correct?: boolean }
) => {
  const response = await api.patch(`/exam-student-answers/${answerId}/grade`, payload);
  return response.data;
};

/**
 * Export exam results
 * GET /exams/{examId}/export-results
 */
export const exportExamResults = async (examId: string) => {
  const response = await api.get(`/exams/${examId}/export-results`, {
    responseType: "blob",
  });
  return response;
};

/**
 * Download exam results helper that handles blob creation and triggering download
 */
export const downloadExamResults = async (examId: string, defaultFileName?: string) => {
  const response = await exportExamResults(examId);

  // Extract filename from Content-Disposition header if available
  const contentDisposition =
    response.headers?.["content-disposition"] ||
    response.headers?.["Content-Disposition"];
  let filename = defaultFileName || `hasil-ujian-${examId}.xlsx`;

  if (contentDisposition) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) {
      filename = matches[1].replace(/['"]/g, "").trim();
    }
  }

  const blob = new Blob([response.data], {
    type:
      (response.headers?.["content-type"] as string | undefined) ||
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const rekapService = {
  getExamStudents,
  getExamStudentAnswers,
  gradeEssayAnswer,
  exportExamResults,
  downloadExamResults,
};

