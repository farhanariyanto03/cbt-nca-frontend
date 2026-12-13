import { api } from "@/lib/axios";
import type { PaginatedResponse } from "@/types/paginate.type";
import type {
  Profile,
  ProfileApiResponse,
  CreateProfilePayload,
  UpdateProfilePayload,
  ProfileQueryParams,
  ImportProfilesPayload,
  ImportProfilesResponse,
} from "../types/profile.types";

// GET ALL PROFILES
export const getProfiles = async (
  params?: ProfileQueryParams
): Promise<PaginatedResponse<Profile>> => {
  const response = await api.get("/profiles", {
    params: {
      sort_by: "name",
      sort_dir: "asc",
      ...params,
    },
  });
  return response.data;
};

// GET PROFILE BY ID
export const getProfileById = async (
  id: string
): Promise<ProfileApiResponse<Profile>> => {
  const response = await api.get(`/profiles/${id}`);
  return response.data;
};

// CREATE PROFILE
export const createProfile = async (
  payload: CreateProfilePayload
): Promise<ProfileApiResponse<Profile>> => {
  const response = await api.post("/profiles", payload);
  return response.data;
};

// UPDATE PROFILE
export const updateProfile = async (
  id: string,
  payload: UpdateProfilePayload
): Promise<ProfileApiResponse<Profile>> => {
  const response = await api.put(`/profiles/${id}`, payload);
  return response.data;
};

// DELETE PROFILE
export const deleteProfile = async (
  id: string
): Promise<ProfileApiResponse<{ id: string }>> => {
  const response = await api.delete(`/profiles/${id}`);
  return response.data;
};

// DOWNLOAD PROFILE TEMPLATE EXCEL
export const downloadProfileTemplate = async (
  customFilename?: string
): Promise<void> => {
  const response = await api.get("/profiles/template", {
    responseType: "blob",
  });

  const contentDisposition =
    response.headers?.["content-disposition"] ||
    response.headers?.["Content-Disposition"];
  let filename = customFilename || "template_import_profile.xlsx";

  if (contentDisposition) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(contentDisposition);
    if (matches != null && matches[1]) {
      filename = matches[1].replace(/['"]/g, "").trim();
    }
  }

  const blob = new Blob([response.data], {
    type:
      (response.headers?.["content-type"] as string | undefined) ||
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// IMPORT PROFILES FROM EXCEL
export const importProfiles = async (
  payload: ImportProfilesPayload
): Promise<ImportProfilesResponse> => {
  const formData = new FormData();
  formData.append("file", payload.file);
  if (payload.user_type) {
    formData.append("user_type", payload.user_type);
  }

  const response = await api.post("/profiles/import", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};


