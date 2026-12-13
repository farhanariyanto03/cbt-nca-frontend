import axios from "axios";
import { useAuthStore } from "@/store/auth.store";

// Samakan hostname FE & BE (localhost vs 127.0.0.1) agar browser mau mengirim cookie SameSite=Lax
const defaultHost =
  typeof window !== "undefined" ? window.location.hostname : "127.0.0.1";

const BASE_URL =
  (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
  `http://${defaultHost}:8000/api/`;

export const API_ROOT_URL = BASE_URL.replace(/\/api\/?$/, "/");

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
  // Wajib true agar cookie HttpOnly (laravel_session) & XSRF-TOKEN ikut terkirim di setiap request
  withCredentials: true,
  withXSRFToken: true,
});

// Tangani 401 unauthorized: bersihkan store, storage & redirect ke login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        useAuthStore.getState().logout();

        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
