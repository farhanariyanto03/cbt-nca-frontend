import { useAuthStore } from "@/store/auth.store";

const PARENT_ROLES = ["parent", "orang tua", "wali", "wali murid"];

export function useIsParent(): boolean {
  const role = useAuthStore((s) => s.role);
  const userType = useAuthStore((s) => s.user?.profile?.user_type);

  if (userType && PARENT_ROLES.includes(userType.toLowerCase())) {
    return true;
  }
  if (!role) return false;
  return PARENT_ROLES.includes(role.toLowerCase());
}
