import { api } from "@/lib/axios";
import type { UpdateMyProfilePayload, ProfileApiResponse, Profile } from "../types/profile.types";
import type { AuthApiResponse, AuthUser } from "@/features/auth/types/auth.types";

/**
 * Mengambil data profil user yang sedang login dari /me
 */
export const getMyProfile = async (): Promise<AuthApiResponse<AuthUser>> => {
  const response = await api.get("/me");
  return response.data;
};

/**
 * Mengambil detail profil berdasarkan ID
 */
export const getProfileById = async (
  id: string
): Promise<ProfileApiResponse<Profile>> => {
  const response = await api.get(`/profiles/${id}`);
  return response.data;
};

/**
 * Mengupdate data profil pengguna
 */
export const updateMyProfile = async (
  profileId: string,
  payload: UpdateMyProfilePayload
): Promise<ProfileApiResponse<Profile>> => {
  const response = await api.put(`/profiles/${profileId}`, payload);
  return response.data;
};

export const myProfileService = {
  getMyProfile,
  getProfileById,
  updateMyProfile,
};

export default myProfileService;
