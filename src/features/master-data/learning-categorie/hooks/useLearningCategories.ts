import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllLearningCategories,
  getLearningCategorieById,
  createLearningCategorie,
  updateLearningCategorie,
  deleteLearningCategorie,
} from "../services/learning-categorie.service";
import type {
  CreateLearningCategoriePayload,
  UpdateLearningCategoriePayload,
  LearningCategorieQueryParams,
} from "../types/learning-categorie.type";

export const LEARNING_CATEGORIE_QUERY_KEY = ["learning-categories"];

export function useLearningCategories(params?: LearningCategorieQueryParams) {
  return useQuery({
    queryKey: [...LEARNING_CATEGORIE_QUERY_KEY, params],
    queryFn: () => getAllLearningCategories(params),
  });
}

export function useLearningCategorieById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...LEARNING_CATEGORIE_QUERY_KEY, id],
    queryFn: () => (id ? getLearningCategorieById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useLearningCategorieById as useLearningCategorie };

export function useCreateLearningCategorie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLearningCategoriePayload) => createLearningCategorie(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEARNING_CATEGORIE_QUERY_KEY });
    },
  });
}

export function useUpdateLearningCategorie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLearningCategoriePayload }) =>
      updateLearningCategorie(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEARNING_CATEGORIE_QUERY_KEY });
    },
  });
}

export function useDeleteLearningCategorie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLearningCategorie(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEARNING_CATEGORIE_QUERY_KEY });
    },
  });
}
