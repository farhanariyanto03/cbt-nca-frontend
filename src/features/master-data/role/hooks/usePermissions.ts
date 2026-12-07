import { useQuery } from "@tanstack/react-query";
import { getPermissions } from "../services/permission.service";

export const PERMISSION_QUERY_KEY = ["permissions"];

export function usePermissions() {
  return useQuery({
    queryKey: PERMISSION_QUERY_KEY,
    queryFn: getPermissions,
    staleTime: 5 * 60 * 1000,
  });
}
