import { api } from "@/lib/axios";
import type {
  ExamAvailableStudentsResponse,
  SyncExamStudentsPayload,
  SyncExamStudentsResponse,
  ExamStudentQueryParams,
} from "../types/exam-student.types";

/**
 * Get available students enrolled in the exam's program
 * GET /exams/{examId}/available-students
 */
export const getAvailableStudents = async (
  examId: string,
  params?: ExamStudentQueryParams
): Promise<ExamAvailableStudentsResponse> => {
  const response = await api.get(`/exams/${examId}/available-students`, { params });
  return response.data;
};

/**
 * Sync / Assign students to an exam via profile IDs checklist
 * POST /exams/{examId}/students
 */
export const syncExamStudents = async (
  examId: string,
  payload: SyncExamStudentsPayload
): Promise<SyncExamStudentsResponse> => {
  const response = await api.post(`/exams/${examId}/students`, payload);
  return response.data;
};

/**
 * Get students officially assigned to the exam
 * GET /exams/{examId}/students
 */
export const getExamStudents = async (
  examId: string,
  params?: ExamStudentQueryParams
): Promise<ExamAvailableStudentsResponse> => {
  const response = await api.get(`/exams/${examId}/students`, { params });
  return response.data;
};

export const examStudentService = {
  getAvailableStudents,
  syncExamStudents,
  getExamStudents,
};
