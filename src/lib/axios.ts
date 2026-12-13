import axios from "axios";

const BASE_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_URL || "https://api.bimbelnca.com/api/"
  : "/api/";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  },
  withCredentials: true,
  withXSRFToken: true,
});

// Tangani 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      ["role", "name", "user", "permissions"].forEach((key) =>
        localStorage.removeItem(key)
      );

      // Hindari looping redirect jika sudah di halaman login
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/" &&
        !window.location.pathname.includes("/login")
      ) {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
