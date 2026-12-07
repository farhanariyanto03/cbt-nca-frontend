import { api } from "@/lib/axios";
import type {
  Bimbel,
  BimbelApiResponse,
  CreateBimbelPayload,
  UpdateBimbelPayload,
  BimbelQueryParams,
} from "../types/bimbel.types";

// GET ALL BIMBELS
export const getAllBimbels = async (
  params?: BimbelQueryParams
): Promise<BimbelApiResponse<Bimbel[]>> => {
  const response = await api.get("/bimbels", { params });
  return response.data;
};

// GET BIMBEL BY ID
export const getBimbelById = async (
  id: string
): Promise<BimbelApiResponse<Bimbel>> => {
  const response = await api.get(`/bimbels/${id}`);
  return response.data;
};

// CREATE BIMBEL
export const createBimbel = async (
  data: CreateBimbelPayload
): Promise<BimbelApiResponse<Bimbel>> => {
  const response = await api.post("/bimbels", data);
  return response.data;
};

// UPDATE BIMBEL
export const updateBimbel = async (
  id: string,
  data: UpdateBimbelPayload
): Promise<BimbelApiResponse<Bimbel>> => {
  const response = await api.put(`/bimbels/${id}`, data);
  return response.data;
};

// DELETE BIMBEL
export const deleteBimbel = async (
  id: string
): Promise<BimbelApiResponse<Bimbel>> => {
  const response = await api.delete(`/bimbels/${id}`);
  return response.data;
};

export const bimbelService = {
  getAllBimbels,
  getBimbelById,
  createBimbel,
  updateBimbel,
  deleteBimbel,
};
