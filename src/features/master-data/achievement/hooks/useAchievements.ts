import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllAchievements,
  getAchievementById,
  createAchievement,
  updateAchievement,
  deleteAchievement,
} from "../services/achievement.service";
import type {
  CreateAchievementPayload,
  UpdateAchievementPayload,
  AchievementQueryParams,
} from "../types/achievement.type";

export const ACHIEVEMENT_QUERY_KEY = ["achievements"];

export function useAchievements(params?: AchievementQueryParams) {
  return useQuery({
    queryKey: [...ACHIEVEMENT_QUERY_KEY, params],
    queryFn: () => getAllAchievements(params),
  });
}

export function useAchievement(id: string | undefined | null) {
  return useQuery({
    queryKey: [...ACHIEVEMENT_QUERY_KEY, id],
    queryFn: () => (id ? getAchievementById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export function useCreateAchievement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAchievementPayload) => createAchievement(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENT_QUERY_KEY });
    },
  });
}

export function useUpdateAchievement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAchievementPayload }) =>
      updateAchievement(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENT_QUERY_KEY });
    },
  });
}

export function useDeleteAchievement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteAchievement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACHIEVEMENT_QUERY_KEY });
    },
  });
}
