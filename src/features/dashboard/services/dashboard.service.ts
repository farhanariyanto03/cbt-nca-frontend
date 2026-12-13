import { api } from "@/lib/axios";
import type {
  DashboardStatsResponse,
  AdminDashboardData,
  OwnerDashboardData,
  TentorDashboardData,
} from "../types/dashboard.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getDashboardStats = async (year?: number): Promise<DashboardStatsResponse> => {
  const response = await api.get<ApiResponse<DashboardStatsResponse>>("/dashboard/stats", {
    params: year ? { year } : undefined,
  });
  return response.data.data;
};

export const getAdminDashboardStats = async (year?: number): Promise<AdminDashboardData> => {
  const response = await api.get<ApiResponse<AdminDashboardData>>("/dashboard/admin-stats", {
    params: year ? { year } : undefined,
  });
  return response.data.data;
};

export const getOwnerDashboardStats = async (year?: number): Promise<OwnerDashboardData> => {
  const response = await api.get<ApiResponse<OwnerDashboardData>>("/dashboard/owner-stats", {
    params: year ? { year } : undefined,
  });
  return response.data.data;
};

export const getTentorDashboardStats = async (): Promise<TentorDashboardData> => {
  const response = await api.get<ApiResponse<TentorDashboardData>>("/dashboard/tentor-stats");
  return response.data.data;
};
