import { api } from "@/lib/axios";
import type {
  QuestionBank,
  QuestionBankDetail,
  QuestionBankApiResponse,
  CreateQuestionBankPayload,
  UpdateQuestionBankPayload,
  QuestionBankQueryParams,
} from "../types/question-bank.types";

// GET ALL QUESTION BANKS
export const getAllQuestionBanks = async (
  params?: QuestionBankQueryParams
): Promise<QuestionBankApiResponse<QuestionBank[]>> => {
  const response = await api.get("/question-banks", { params });
  return response.data;
};

// GET QUESTION BANK BY ID
export const getQuestionBankById = async (
  id: string
): Promise<QuestionBankApiResponse<QuestionBankDetail>> => {
  const response = await api.get(`/question-banks/${id}`);
  return response.data;
};

// CREATE QUESTION BANK
export const createQuestionBank = async (
  data: CreateQuestionBankPayload
): Promise<QuestionBankApiResponse<QuestionBank>> => {
  const response = await api.post("/question-banks", data);
  return response.data;
};

// UPDATE QUESTION BANK
export const updateQuestionBank = async (
  id: string,
  data: UpdateQuestionBankPayload
): Promise<QuestionBankApiResponse<QuestionBank>> => {
  const response = await api.put(`/question-banks/${id}`, data);
  return response.data;
};

// UPDATE QUESTION BANK STATUS
export const updateQuestionBankStatus = async (
  id: string,
  status?: "draft" | "public" | string
): Promise<QuestionBankApiResponse<QuestionBank>> => {
  const response = await api.put(`/question-banks/${id}/status`, { status });
  return response.data;
};

// UPDATE QUESTION BANK PRACTICE
export const updateQuestionBankPractice = async (
  id: string,
  practice: boolean | number
): Promise<QuestionBankApiResponse<QuestionBank>> => {
  const response = await api.put(`/question-banks/${id}/practice`, {
    practice: practice ? 1 : 0,
  });
  return response.data;
};

// DELETE QUESTION BANK
export const deleteQuestionBank = async (
  id: string
): Promise<QuestionBankApiResponse<QuestionBank>> => {
  const response = await api.delete(`/question-banks/${id}`);
  return response.data;
};

export const questionBankService = {
  getAllQuestionBanks,
  getQuestionBankById,
  createQuestionBank,
  updateQuestionBank,
  updateQuestionBankStatus,
  updateQuestionBankPractice,
  deleteQuestionBank,
};
