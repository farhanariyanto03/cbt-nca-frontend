import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
} from "../services/program.service";
import type {
  CreateProgramPayload,
  UpdateProgramPayload,
  ProgramQueryParams,
} from "../types/program.type";

export const PROGRAM_QUERY_KEY = ["programs"];

export function usePrograms(params?: ProgramQueryParams) {
  return useQuery({
    queryKey: [...PROGRAM_QUERY_KEY, params],
    queryFn: () => getAllPrograms(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProgramById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...PROGRAM_QUERY_KEY, id],
    queryFn: () => (id ? getProgramById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useProgramById as useProgram };

export function useCreateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProgramPayload) => createProgram(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROGRAM_QUERY_KEY });
    },
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProgramPayload }) =>
      updateProgram(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROGRAM_QUERY_KEY });
    },
  });
}

export function useDeleteProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProgram(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROGRAM_QUERY_KEY });
    },
  });
}
