import { api } from "@/lib/axios";
import type {
  User,
  UserApiResponse,
  CreateUserPayload,
  UpdateUserPayload,
  UserQueryParams,
} from "../types/user.types";

// GET ALL USERS
export const getAllUsers = async (
  params?: UserQueryParams
): Promise<UserApiResponse<User[]>> => {
  const response = await api.get("/users", { params });
  return response.data;
};

// GET USER BY ID
export const getUserById = async (
  id: string
): Promise<UserApiResponse<User>> => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

// CREATE USER
export const createUser = async (
  data: CreateUserPayload
): Promise<UserApiResponse<User>> => {
  const response = await api.post("/users", data);
  return response.data;
};

// UPDATE USER
export const updateUser = async (
  id: string,
  data: UpdateUserPayload
): Promise<UserApiResponse<User>> => {
  const response = await api.put(`/users/${id}`, data);
  return response.data;
};

// DELETE USER
export const deleteUser = async (
  id: string
): Promise<UserApiResponse<{ id: string }>> => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};