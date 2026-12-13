import { api } from "@/lib/axios";
import type {
  LoginPayload,
  LoginResponseData,
  AuthApiResponse,
  AuthUser,
} from "../types/auth.types";

// POST /login (Laravel sets HttpOnly session & XSRF-TOKEN cookies on login response)
export const login = async (
  payload: LoginPayload
): Promise<AuthApiResponse<LoginResponseData>> => {
  const response = await api.post("/login", payload);
  return response.data;
};

// POST /logout
export const logout = async (): Promise<AuthApiResponse<null>> => {
  const response = await api.post("/logout");
  return response.data;
};

// GET /me (or current authenticated user info)
export const getMe = async (): Promise<AuthApiResponse<AuthUser>> => {
  const response = await api.get("/me");
  return response.data;
};

export const authService = {
  login,
  logout,
  getMe,
};

export default authService;
