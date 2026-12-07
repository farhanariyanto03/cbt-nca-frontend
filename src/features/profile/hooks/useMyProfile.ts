import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyProfile, updateMyProfile } from "../services/profile.service";
import { useAuthStore } from "@/store/auth.store";
import type { UpdateMyProfilePayload } from "../types/profile.types";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { showSuccessToast, showErrorToast } from "@/components/ui/sweet-alert";
import { AUTH_QUERY_KEY } from "@/features/auth/hooks/useAuth";

export const MY_PROFILE_QUERY_KEY = "my-profile";

export function useMyProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userIdentifier = user?.id || user?.email || user?.username || "";

  return useQuery({
    queryKey: [MY_PROFILE_QUERY_KEY, userIdentifier],
    queryFn: async () => {
      const res = await getMyProfile();
      if (res.data) {
        setUser(res.data);
      }
      return res.data;
    },
    enabled: Boolean(isAuthenticated && userIdentifier),
    staleTime: 0, // Selalu fresh data saat halaman dibuka
    refetchOnMount: true,
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();

  return useMutation({
    mutationFn: async ({
      profileId,
      payload,
    }: {
      profileId: string;
      payload: UpdateMyProfilePayload;
    }) => {
      return updateMyProfile(profileId, payload);
    },
    onSuccess: (response, variables) => {
      const updatedProfile = response.data;

      // Sinkronkan data ke auth store
      if (user) {
        const updatedUser: AuthUser = {
          ...user,
          name: updatedProfile?.name || variables.payload.name || user.name,
          profile: {
            ...(user.profile || {}),
            ...updatedProfile,
            name: variables.payload.name,
            phone: variables.payload.phone,
            gender: variables.payload.gender,
            birthdate: variables.payload.birthdate,
            address: variables.payload.address,
            education: variables.payload.education,
          },
        };
        setUser(updatedUser);
      }

      // Invalidate queries agar komponen lain sinkron
      queryClient.invalidateQueries({ queryKey: [MY_PROFILE_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["profiles"] });

      showSuccessToast("Profil berhasil diperbarui!");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Gagal memperbarui profil. Silakan coba lagi.";
      showErrorToast(message);
    },
  });
}
