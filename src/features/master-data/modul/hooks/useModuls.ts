import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllModuls,
  getModulById,
  createModul,
  updateModul,
  deleteModul,
} from "../services/modul.service";
import type {
  CreateModulPayload,
  UpdateModulPayload,
  ModulQueryParams,
} from "../types/modul.type";

export const MODUL_QUERY_KEY = ["moduls"];

export function useModuls(params?: ModulQueryParams) {
  return useQuery({
    queryKey: [...MODUL_QUERY_KEY, params],
    queryFn: () => getAllModuls(params),
  });
}

export function useModulById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...MODUL_QUERY_KEY, id],
    queryFn: () => (id ? getModulById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useModulById as useModul };

export function useCreateModul() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateModulPayload) => createModul(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MODUL_QUERY_KEY });
    },
  });
}

export function useUpdateModul() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateModulPayload }) =>
      updateModul(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MODUL_QUERY_KEY });
    },
  });
}

export function useDeleteModul() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteModul(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MODUL_QUERY_KEY });
    },
  });
}
