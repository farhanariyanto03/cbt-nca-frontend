import { api, API_ROOT_URL } from "@/lib/axios";
import type {
  LoginPayload,
  LoginResponseData,
  AuthApiResponse,
  AuthUser,
} from "../types/auth.types";

// POST /login (fetch CSRF cookie first for Sanctum HttpOnly session auth)
export const login = async (
  payload: LoginPayload
): Promise<AuthApiResponse<LoginResponseData>> => {
  await api.get("sanctum/csrf-cookie", { baseURL: API_ROOT_URL });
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
