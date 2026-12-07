import { api } from "@/lib/axios";
import type {
  Exam,
  ExamApiResponse,
  CreateExamPayload,
  UpdateExamPayload,
  ExamQueryParams,
  AvailableQuestionBanksResponse,
  ExamQuestionsResponse,
  StudentExamSessionResponse,
  SaveStudentAnswerPayload,
  ExamLeaderboardResponse,
} from "../types/exam.type";

// GET ALL EXAMS
export const getAllExams = async (
  params?: ExamQueryParams
): Promise<ExamApiResponse<Exam[]>> => {
  const response = await api.get("/exams", { params });
  return response.data;
};

// GET EXAM BY ID
export const getExamById = async (
  id: string
): Promise<ExamApiResponse<Exam>> => {
  const response = await api.get(`/exams/${id}`);
  return response.data;
};

// CREATE EXAM
export const createExam = async (
  data: CreateExamPayload
): Promise<ExamApiResponse<Exam>> => {
  const response = await api.post("/exams", data);
  return response.data;
};

// UPDATE EXAM
export const updateExam = async (
  id: string,
  data: UpdateExamPayload
): Promise<ExamApiResponse<Exam>> => {
  const response = await api.put(`/exams/${id}`, data);
  return response.data;
};

// DELETE EXAM
export const deleteExam = async (
  id: string
): Promise<ExamApiResponse<Exam>> => {
  const response = await api.delete(`/exams/${id}`);
  return response.data;
};

// GET AVAILABLE QUESTION BANKS FOR EXAM
export const getAvailableQuestionBanks = async (
  examId: string
): Promise<AvailableQuestionBanksResponse> => {
  const response = await api.get(`/exams/${examId}/available-question-banks`);
  return response.data;
};

// GET EXAM QUESTIONS
export const getExamQuestions = async (
  examId: string
): Promise<ExamQuestionsResponse> => {
  const response = await api.get(`/exams/${examId}/questions`);
  return response.data;
};

// GET AVAILABLE STUDENTS FOR EXAM
export const getAvailableStudents = async (
  examId: string,
  params?: Record<string, any>
) => {
  const response = await api.get(`/exams/${examId}/available-students`, { params });
  return response.data;
};

// SYNC / ASSIGN STUDENTS TO EXAM
export const syncExamStudents = async (
  examId: string,
  payload: { profile_ids: string[] }
) => {
  const response = await api.post(`/exams/${examId}/students`, payload);
  return response.data;
};

// START EXAM (STUDENT)
export const startExam = async (
  examId: string,
  payload?: { token?: string }
) => {
  const response = await api.post(`/exams/${examId}/start`, payload);
  return response.data;
};

// GET STUDENT EXAM SESSION
export const getStudentExamSession = async (
  examId: string
): Promise<StudentExamSessionResponse> => {
  const response = await api.get(`/exams/${examId}/student-session`);
  return response.data;
};

// SAVE STUDENT ANSWER (AUTOSAVE)
export const saveStudentAnswer = async (
  examId: string,
  payload: SaveStudentAnswerPayload
) => {
  const response = await api.post(`/exams/${examId}/answers`, payload);
  return response.data;
};

// TOGGLE STUDENT ANSWER DOUBTFUL (RAGU-RAGU)
export const toggleStudentAnswerDoubtful = async (
  examId: string,
  answerId: string
) => {
  const response = await api.post(`/exams/${examId}/answers/${answerId}/doubtful`);
  return response.data;
};


// GET EXAM LEADERBOARD (HALL OF FAME)
export const getExamLeaderboard = async (
  examId: string
): Promise<ExamApiResponse<ExamLeaderboardResponse>> => {
  const response = await api.get(`/exams/${examId}/leaderboard`);
  return response.data;
};

// FINISH EXAM (SUBMIT)
export const finishStudentExam = async (examId: string) => {
  const response = await api.post(`/exams/${examId}/finish`);
  return response.data;
};

export const examService = {
  getAllExams,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  getAvailableQuestionBanks,
  getExamQuestions,
  getAvailableStudents,
  syncExamStudents,
  startExam,
  getStudentExamSession,
  saveStudentAnswer,
  toggleStudentAnswerDoubtful,
  finishStudentExam,
  getExamLeaderboard,
};



