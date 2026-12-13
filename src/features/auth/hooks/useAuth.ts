import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login as loginApi, logout as logoutApi, getMe as getMeApi } from "../services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import type { LoginPayload, AuthUser } from "../types/auth.types";
import {
  showSuccessToast,
  showErrorToast,
  showConfirmation,
} from "@/components/ui/sweet-alert";

export const AUTH_QUERY_KEY = ["auth", "me"];

export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: LoginPayload) => loginApi(payload),
    onSuccess: (response, variables) => {
      // Handle various response token formats flexibly
      const token =
        response.data?.token ||
        response.data?.access_token ||
        response.token ||
        response.access_token ||
        "";

      const responseData = (response.data || {}) as any;
      const rawUser =
        responseData?.user ||
        response.user ||
        (typeof responseData === "object" && responseData?.email ? responseData : null);

      const user: AuthUser = rawUser
        ? {
            ...rawUser,
            email: rawUser.email || variables.email,
            permissions: rawUser.permissions || [],
          }
        : {
            email: variables.email,
            role: "",
            permissions: [],
          };

      const roleName = (
        typeof user.role === "string"
          ? user.role
          : user.role?.name || ""
      ).toLowerCase();

      const userType = (user.profile?.user_type || "").toLowerCase();

      const redirectPath = ["student", "siswa", "peserta"].includes(roleName)
        ? "/student/dashboard"
        : ["parent", "orang tua", "wali", "wali murid"].includes(roleName) ||
            userType === "parent"
          ? "/parent/dashboard"
          : "/dashboard";

      queryClient.clear();
      setAuth(token || "", user);
      showSuccessToast("Login berhasil! Selamat datang kembali.");
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      navigate(redirectPath, { replace: true });
    },
    onError: async (error: any, variables) => {
      const data = error?.response?.data;
      if (
        error?.response?.status === 409 &&
        (data?.requires_force || data?.code === "ALREADY_LOGGED_IN") &&
        !variables.force
      ) {
        const result = await showConfirmation(
          "Akun Sedang Aktif",
          "Akun ini sedang login di perangkat lain. Tetap masuk dan keluarkan sesi sebelumnya?",
          "Ya, Tetap Masuk",
          "Batal",
          "warning"
        );
        if (result.isConfirmed) {
          mutation.mutate({ ...variables, force: 1 });
        }
        return;
      }

      const message =
        data?.message ||
        data?.error ||
        error?.message ||
        "Login gagal, periksa email dan password Anda.";
      showErrorToast(message);
    },
  });

  return mutation;
}

export function useLogout() {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logoutApi(),
    onSettled: () => {
      // Clear store & local storage always, even if API call fails
      logout();
      queryClient.clear();
      showSuccessToast("Anda telah berhasil keluar dari sesi.");
      navigate("/", { replace: true });
    },
  });
}

export function useCurrentUser(options?: { enabled?: boolean }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const res = await getMeApi();
      if (res.data) {
        setUser(res.data);
      }
      return res.data;
    },
    enabled: options?.enabled !== undefined ? isAuthenticated && options.enabled : isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function useAuth() {
  const { user, token, isAuthenticated, setAuth, logout, setUser } = useAuthStore();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  return {
    user,
    token,
    isAuthenticated,
    setAuth,
    setUser,
    logout,
    loginMutation,
    logoutMutation,
  };
}
