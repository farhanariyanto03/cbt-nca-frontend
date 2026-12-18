import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

export function useInfiniteModuls(params?: Omit<ModulQueryParams, "page" | "all">) {
  return useInfiniteQuery({
    queryKey: [...MODUL_QUERY_KEY, "infinite", params],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getAllModuls({
        per_page: 10,
        ...params,
        page: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      const meta = lastPage.meta;
      if (!meta) return undefined;
      return meta.current_page < meta.last_page ? meta.current_page + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000,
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
