import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Role } from "@/features/master-data/role/types/role.types";

export interface AuthUser {
  id?: string;
  email: string;
  username?: string;
  name?: string;
  profile_id?: string | null;
  role_id?: string | null;
  profile?: Profile | null;
  role?: Role | string | null;
  permissions?: string[];
  has_overdue_invoice?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember_me?: boolean;
  force?: boolean | 0 | 1;
}

export interface LoginResponseData {
  access_token: string;
  token_type: string;
  user: AuthUser;
  token?: string;
}

export interface AuthApiResponse<T = LoginResponseData> {
  success: boolean;
  message: string;
  data: T;
  token?: string;
  access_token?: string;
  user?: AuthUser;
}
