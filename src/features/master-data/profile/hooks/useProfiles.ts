import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProfiles,
  getProfileById,
  createProfile,
  updateProfile,
  deleteProfile,
  importProfiles,
} from "../services/profile.service";
import type {
  CreateProfilePayload,
  UpdateProfilePayload,
  ProfileQueryParams,
  ImportProfilesPayload,
} from "../types/profile.types";

export const PROFILE_QUERY_KEY = ["profiles"];

export function useProfiles(params?: ProfileQueryParams) {
  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, params],
    queryFn: () => getProfiles(params),
    staleTime: 5 * 60 * 1000,
  });
}

export function useProfileById(id: string | null | undefined) {
  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, id],
    queryFn: () => (id ? getProfileById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useProfileById as useProfile };

export function useCreateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProfilePayload) => createProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProfilePayload }) =>
      updateProfile(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useDeleteProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProfile(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useImportProfiles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ImportProfilesPayload) => importProfiles(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}


