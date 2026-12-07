import { api } from "@/lib/axios";
import type {
  LearningCategorie,
  LearningCategorieApiResponse,
  CreateLearningCategoriePayload,
  UpdateLearningCategoriePayload,
  LearningCategorieQueryParams,
} from "../types/learning-categorie.type";

// GET ALL LEARNING CATEGORIES
export const getAllLearningCategories = async (
  params?: LearningCategorieQueryParams
): Promise<LearningCategorieApiResponse<LearningCategorie[]>> => {
  const response = await api.get("/learning-categories", { params });
  return response.data;
};

// GET LEARNING CATEGORY BY ID
export const getLearningCategorieById = async (
  id: string
): Promise<LearningCategorieApiResponse<LearningCategorie>> => {
  const response = await api.get(`/learning-categories/${id}`);
  return response.data;
};

// CREATE LEARNING CATEGORY
export const createLearningCategorie = async (
  data: CreateLearningCategoriePayload
): Promise<LearningCategorieApiResponse<LearningCategorie>> => {
  const response = await api.post("/learning-categories", data);
  return response.data;
};

// UPDATE LEARNING CATEGORY
export const updateLearningCategorie = async (
  id: string,
  data: UpdateLearningCategoriePayload
): Promise<LearningCategorieApiResponse<LearningCategorie>> => {
  const response = await api.put(`/learning-categories/${id}`, data);
  return response.data;
};

// DELETE LEARNING CATEGORY
export const deleteLearningCategorie = async (
  id: string
): Promise<LearningCategorieApiResponse<LearningCategorie>> => {
  const response = await api.delete(`/learning-categories/${id}`);
  return response.data;
};

export const learningCategorieService = {
  getAllLearningCategories,
  getLearningCategorieById,
  createLearningCategorie,
  updateLearningCategorie,
  deleteLearningCategorie,
};
