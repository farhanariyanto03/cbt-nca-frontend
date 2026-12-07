import { api } from "@/lib/axios";
import type { PermissionsApiResponse } from "../types/role.types";

/**
 * Fetch all available permissions grouped by feature
 */
export const getPermissions = async (): Promise<PermissionsApiResponse> => {
  const response = await api.get("/permissions");
  return response.data;
};
