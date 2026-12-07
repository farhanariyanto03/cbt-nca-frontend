import { api } from "@/lib/axios";
import type {
  Modul,
  ModulApiResponse,
  CreateModulPayload,
  UpdateModulPayload,
  ModulQueryParams,
} from "../types/modul.type";

// GET ALL MODULS
export const getAllModuls = async (
  params?: ModulQueryParams
): Promise<ModulApiResponse<Modul[]>> => {
  const response = await api.get("/moduls", { params });
  return response.data;
};

// GET MODUL BY ID
export const getModulById = async (
  id: string
): Promise<ModulApiResponse<Modul>> => {
  const response = await api.get(`/moduls/${id}`);
  return response.data;
};

// CREATE MODUL
export const createModul = async (
  data: CreateModulPayload
): Promise<ModulApiResponse<Modul>> => {
  const response = await api.post("/moduls", data);
  return response.data;
};

// UPDATE MODUL
export const updateModul = async (
  id: string,
  data: UpdateModulPayload
): Promise<ModulApiResponse<Modul>> => {
  const response = await api.put(`/moduls/${id}`, data);
  return response.data;
};

// DELETE MODUL
export const deleteModul = async (
  id: string
): Promise<ModulApiResponse<Modul>> => {
  const response = await api.delete(`/moduls/${id}`);
  return response.data;
};

export const modulService = {
  getAllModuls,
  getModulById,
  createModul,
  updateModul,
  deleteModul,
};
