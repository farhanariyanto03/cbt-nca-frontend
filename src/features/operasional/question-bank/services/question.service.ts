import { api } from "@/lib/axios";
import type {
  Question,
  CreateQuestionPayload,
  UpdateQuestionPayload,
  ImportQuestionsPayload,
  QuestionApiResponse,
} from "../types/question.types";

// GET QUESTION BY ID
export const getQuestionById = async (
  id: string
): Promise<QuestionApiResponse<Question>> => {
  const response = await api.get(`/questions/${id}`);
  return response.data;
};

// CREATE QUESTION
export const createQuestion = async (
  data: CreateQuestionPayload
): Promise<QuestionApiResponse<Question>> => {
  const response = await api.post("/questions", data);
  return response.data;
};

// UPDATE QUESTION
export const updateQuestion = async (
  id: string,
  data: UpdateQuestionPayload
): Promise<QuestionApiResponse<Question>> => {
  const response = await api.put(`/questions/${id}`, data);
  return response.data;
};

// DELETE QUESTION
export const deleteQuestion = async (
  id: string
): Promise<QuestionApiResponse<Question>> => {
  const response = await api.delete(`/questions/${id}`);
  return response.data;
};

// IMPORT QUESTIONS FROM EXCEL
export const importQuestions = async (
  payload: ImportQuestionsPayload
): Promise<QuestionApiResponse<null>> => {
  const formData = new FormData();
  formData.append("question_bank_id", payload.question_bank_id);
  formData.append("file", payload.file);

  const response = await api.post("/questions/import", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const questionService = {
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  importQuestions,
};

