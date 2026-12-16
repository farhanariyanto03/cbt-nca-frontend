import type { PaginatedMeta } from "@/types/paginate.type";

export type AchievementStatus = "active" | "inactive";

export interface Achievement {
  id: string;
  name: string;
  title: string;
  description: string | null;
  location: string | null;
  achievement_date: string | null;
  image: string | null;
  image_url: string | null;
  status: AchievementStatus;
  created_at?: string;
  updated_at?: string;
}

export interface AchievementApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateAchievementPayload {
  name: string;
  title: string;
  description?: string | null;
  location?: string | null;
  achievement_date?: string | null;
  image?: File | null;
  status?: AchievementStatus;
}

export type UpdateAchievementPayload = Partial<CreateAchievementPayload>;

export type AchievementQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  status?: AchievementStatus;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
