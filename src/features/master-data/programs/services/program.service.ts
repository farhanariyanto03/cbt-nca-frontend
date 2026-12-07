import { api } from "@/lib/axios";
import type {
  Program,
  ProgramApiResponse,
  CreateProgramPayload,
  UpdateProgramPayload,
  ProgramQueryParams,
} from "../types/program.type";

// GET ALL PROGRAMS
export const getAllPrograms = async (
  params?: ProgramQueryParams
): Promise<ProgramApiResponse<Program[]>> => {
  const response = await api.get("/programs", { params });
  return response.data;
};

// GET PROGRAM BY ID
export const getProgramById = async (
  id: string
): Promise<ProgramApiResponse<Program>> => {
  const response = await api.get(`/programs/${id}`);
  return response.data;
};

// CREATE PROGRAM
export const createProgram = async (
  data: CreateProgramPayload
): Promise<ProgramApiResponse<Program>> => {
  const response = await api.post("/programs", data);
  return response.data;
};

// UPDATE PROGRAM
export const updateProgram = async (
  id: string,
  data: UpdateProgramPayload
): Promise<ProgramApiResponse<Program>> => {
  const response = await api.put(`/programs/${id}`, data);
  return response.data;
};

// DELETE PROGRAM
export const deleteProgram = async (
  id: string
): Promise<ProgramApiResponse<Program>> => {
  const response = await api.delete(`/programs/${id}`);
  return response.data;
};

export const programService = {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
};
