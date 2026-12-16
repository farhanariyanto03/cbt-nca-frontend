import { api } from "@/lib/axios";
import type {
  Achievement,
  AchievementApiResponse,
  CreateAchievementPayload,
  UpdateAchievementPayload,
  AchievementQueryParams,
} from "../types/achievement.type";

const buildAchievementFormData = (
  data: CreateAchievementPayload | UpdateAchievementPayload,
  method?: "PUT"
) => {
  const formData = new FormData();
  if (method) {
    formData.append("_method", method);
  }
  if (data.name !== undefined) formData.append("name", data.name);
  if (data.title !== undefined) formData.append("title", data.title);
  if (data.description !== undefined && data.description !== null) {
    formData.append("description", data.description);
  }
  if (data.location !== undefined && data.location !== null) {
    formData.append("location", data.location);
  }
  if (data.achievement_date !== undefined && data.achievement_date !== null) {
    formData.append("achievement_date", data.achievement_date);
  }
  if (data.status !== undefined) {
    formData.append("status", data.status);
  }
  if (data.image instanceof File) {
    formData.append("image", data.image);
  }
  return formData;
};

// GET ALL ACHIEVEMENTS
export const getAllAchievements = async (
  params?: AchievementQueryParams
): Promise<AchievementApiResponse<Achievement[]>> => {
  const response = await api.get("/achievements", { params });
  return response.data;
};

// GET ACHIEVEMENT BY ID
export const getAchievementById = async (
  id: string
): Promise<AchievementApiResponse<Achievement>> => {
  const response = await api.get(`/achievements/${id}`);
  return response.data;
};

// CREATE ACHIEVEMENT
export const createAchievement = async (
  data: CreateAchievementPayload
): Promise<AchievementApiResponse<Achievement>> => {
  if (data.image instanceof File) {
    const formData = buildAchievementFormData(data);
    const response = await api.post("/achievements", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }
  const { image: _image, ...jsonPayload } = data;
  const response = await api.post("/achievements", jsonPayload);
  return response.data;
};

// UPDATE ACHIEVEMENT
export const updateAchievement = async (
  id: string,
  data: UpdateAchievementPayload
): Promise<AchievementApiResponse<Achievement>> => {
  if (data.image instanceof File) {
    const formData = buildAchievementFormData(data, "PUT");
    const response = await api.post(`/achievements/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  }
  const { image: _image, ...jsonPayload } = data;
  const response = await api.put(`/achievements/${id}`, jsonPayload);
  return response.data;
};

// DELETE ACHIEVEMENT
export const deleteAchievement = async (
  id: string
): Promise<AchievementApiResponse<null>> => {
  const response = await api.delete(`/achievements/${id}`);
  return response.data;
};
