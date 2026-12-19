import type { Profile, Gender } from "@/features/master-data/profile/types/profile.types";
import type { AuthUser } from "@/features/auth/types/auth.types";

export type { Profile, Gender, AuthUser };

export interface UpdateMyProfilePayload {
  role_id?: string;
  user_type?: string;
  name: string;
  phone: string;
  gender: Gender | string;
  birthdate: string;
  address: string;
  education?: string | null;
  password?: string;
}

export interface ProfileApiResponse<T = Profile> {
  success: boolean;
  message: string;
  data: T;
}
