import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllBimbels,
  getBimbelById,
  createBimbel,
  updateBimbel,
  deleteBimbel,
} from "../services/bimbel.service";
import type {
  CreateBimbelPayload,
  UpdateBimbelPayload,
  BimbelQueryParams,
} from "../types/bimbel.types";

export const BIMBEL_QUERY_KEY = ["bimbels"];

export function useBimbels(params?: BimbelQueryParams) {
  return useQuery({
    queryKey: [...BIMBEL_QUERY_KEY, params],
    queryFn: () => getAllBimbels(params),
  });
}

export function useBimbelById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...BIMBEL_QUERY_KEY, id],
    queryFn: () => (id ? getBimbelById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useBimbelById as useBimbel };

export function useCreateBimbel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBimbelPayload) => createBimbel(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BIMBEL_QUERY_KEY });
    },
  });
}

export function useUpdateBimbel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBimbelPayload }) =>
      updateBimbel(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BIMBEL_QUERY_KEY });
    },
  });
}

export function useDeleteBimbel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBimbel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BIMBEL_QUERY_KEY });
    },
  });
}
