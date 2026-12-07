import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../services/user.service";
import type { CreateUserPayload, UpdateUserPayload, UserQueryParams } from "../types/user.types";

export const USER_QUERY_KEY = ["users"];

export function useUsers(params?: UserQueryParams) {
  return useQuery({
    queryKey: [...USER_QUERY_KEY, params],
    queryFn: () => getAllUsers(params),
  });
}

export function useUserById(id: string | undefined | null) {
  return useQuery({
    queryKey: [...USER_QUERY_KEY, id],
    queryFn: () => (id ? getUserById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export { useUserById as useUser };

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY });
    },
  });
}

