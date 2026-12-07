import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from "../services/role.service";
import type { CreateRolePayload, UpdateRolePayload, RoleQueryParams } from "../types/role.types";

export const ROLE_QUERY_KEY = ["roles"];

export function useRoles(params?: RoleQueryParams) {
  return useQuery({
    queryKey: [...ROLE_QUERY_KEY, params],
    queryFn: () => getRoles(params),
  });
}

export function useRoleById(id: string | number | null | undefined) {
  return useQuery({
    queryKey: [...ROLE_QUERY_KEY, id],
    queryFn: () => (id ? getRoleById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useRoleById as useRole };

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateRolePayload) => createRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: UpdateRolePayload }) =>
      updateRole(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string | number) => deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLE_QUERY_KEY });
    },
  });
}

