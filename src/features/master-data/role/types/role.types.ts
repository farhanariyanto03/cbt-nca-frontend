import type { PaginatedMeta, PaginatedResponse, PaginationParams } from "@/types/paginate.type";

export interface Permission {
  id: number;
  name: string;
  feature: string;
  action: string;
  guard_name: string;
  created_at?: string;
  updated_at?: string;
}

export interface PermissionsData {
  permissions: Permission[];
  grouped: Record<string, Permission[]>;
}

export interface PermissionsApiResponse {
  success: boolean;
  message: string;
  data: PermissionsData;
}

export interface Role {
  id: string;
  name: string;
  guard_name?: string;
  permissions?: Permission[];
  permission_names?: string[];
  created_at?: string;
  updated_at?: string;
}

export type { PaginatedMeta as RoleMeta, PaginatedResponse, PaginationParams };

export interface RoleApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateRolePayload {
  name: string;
  permissions: string[];
}

export type UpdateRolePayload = CreateRolePayload;

export type RoleQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
