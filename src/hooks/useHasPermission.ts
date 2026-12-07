import { useAuthStore } from "@/store/auth.store";

/**
 * Imperative check for permissions outside React components.
 * 
 * @param permission - Permission name (string) or array of permission names.
 * @param checkAll - If true, user must have ALL permissions. If false (default), user needs ANY of the permissions.
 */
export function checkHasPermission(permission: string | string[], checkAll = false): boolean {
  const user = useAuthStore.getState().user;
  const userRole = (typeof user?.role === "string" ? user.role : user?.role?.name || "").toLowerCase();
  if (userRole === "superadmin" || userRole === "admin") {
    return true;
  }

  const userPerms = user?.permissions ?? [];

  if (Array.isArray(permission)) {
    if (checkAll) {
      return permission.every((p) => userPerms.includes(p));
    }
    return permission.some((p) => userPerms.includes(p));
  }

  return userPerms.includes(permission);
}

export function useHasPermission() {
  const user = useAuthStore((state) => state.user);

  /**
   * Checks if the logged-in user has the required permission(s).
   * Superadmin bypasses all checks.
   * 
   * @param permission - Permission name (string) or array of permission names.
   * @param checkAll - If true, user must have ALL permissions. If false (default), user needs ANY of the permissions.
   */
  const hasPermission = (permission: string | string[], checkAll = false): boolean => {
    const userRole = (typeof user?.role === "string" ? user.role : user?.role?.name || "").toLowerCase();
    if (userRole === "superadmin" || userRole === "admin") {
      return true;
    }

    const userPerms = user?.permissions ?? [];

    if (Array.isArray(permission)) {
      if (checkAll) {
        return permission.every((p) => userPerms.includes(p));
      }
      return permission.some((p) => userPerms.includes(p));
    }

    return userPerms.includes(permission);
  };

  return { hasPermission };
}
