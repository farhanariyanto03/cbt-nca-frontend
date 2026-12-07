import { api } from "@/lib/axios";
import type { PaginatedResponse } from "@/types/paginate.type";
import type {
  Role,
  RoleApiResponse,
  CreateRolePayload,
  UpdateRolePayload,
  RoleQueryParams,
} from "../types/role.types";

// GET ALL ROLES
export const getRoles = async (
  params?: RoleQueryParams
): Promise<PaginatedResponse<Role>> => {
  const response = await api.get("/roles", { params });
  return response.data;
};

// GET ROLE BY ID
export const getRoleById = async (
  id: string | number
): Promise<RoleApiResponse<Role>> => {
  const response = await api.get(`/roles/${id}`);
  return response.data;
};

// CREATE ROLE
export const createRole = async (
  payload: CreateRolePayload
): Promise<RoleApiResponse<Role>> => {
  const response = await api.post("/roles", payload);
  return response.data;
};

// UPDATE ROLE
export const updateRole = async (
  id: string | number,
  payload: UpdateRolePayload
): Promise<RoleApiResponse<Role>> => {
  const response = await api.put(`/roles/${id}`, payload);
  return response.data;
};

// DELETE ROLE
export const deleteRole = async (
  id: string | number
): Promise<RoleApiResponse<{ id: string | number }>> => {
  const response = await api.delete(`/roles/${id}`);
  return response.data;
};
