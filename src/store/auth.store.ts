import { create } from "zustand";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { Role } from "@/features/master-data/role/types/role.types";

export type { AuthUser as User };

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  email: string | null;
  name: string | null;
  phone: string | null;
  role: string | null;
  permissions: string[];
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  setAuth: (token: string, user: AuthUser) => void;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

const AUTH_STORAGE_KEYS = [
  "token",
  "email",
  "name",
  "phone",
  "role",
  "permissions",
  "user",
  "employee_name",
];

const clearStorageAuth = () => {
  if (typeof window === "undefined") return;
  AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
};

const extractRoleName = (role?: Role | string | null): string => {
  if (!role) return "";
  if (typeof role === "string") return role;
  return role.name || "";
};

const extractProfileInfo = (user: AuthUser) => {
  const name = user.profile?.name || user.name || user.username || "";
  const phone = user.profile?.phone || "";
  return { name, phone };
};

const persistAuthData = (_token: string | null, user: AuthUser) => {
  const email = user.email || "";
  const { name, phone } = extractProfileInfo(user);
  const role = extractRoleName(user.role);
  const permissions = user.permissions || [];

  const updatedUser: AuthUser = {
    ...user,
    email,
    name: name || user.name,
    permissions,
  };

  // Token sesi disimpan di HttpOnly cookie oleh server, email & phone cukup di dalam objek user
  try {
    localStorage.removeItem("employee_name");
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("phone");
    localStorage.setItem("name", name);
    localStorage.setItem("role", role);
    localStorage.setItem("permissions", JSON.stringify(permissions));
    localStorage.setItem("user", JSON.stringify(updatedUser));
  } catch (e) {
    console.error("Failed to save auth to localStorage:", e);
  }

  return { email, name, phone, role, permissions, updatedUser };
};

const getStoredAuth = () => {
  if (typeof window === "undefined") {
    return {
      token: null,
      email: null,
      name: null,
      phone: null,
      role: null,
      permissions: [] as string[],
      user: null as AuthUser | null,
    };
  }

  // Token sesi disimpan di HttpOnly cookie oleh server, tidak lagi disimpan di localStorage
  try {
    localStorage.removeItem("employee_name");
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("phone");
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      clearStorageAuth();
      return {
        token: null,
        email: null,
        name: null,
        phone: null,
        role: null,
        permissions: [] as string[],
        user: null as AuthUser | null,
      };
    }

    const name = localStorage.getItem("name");
    const role = localStorage.getItem("role");
    const storedPermissions = localStorage.getItem("permissions");
    const parsedPermissions: string[] = storedPermissions
      ? JSON.parse(storedPermissions)
      : [];

    let user: AuthUser | null = null;
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      console.error("Failed to parse user from localStorage:", e);
    }

    if (!user) {
      clearStorageAuth();
      return {
        token: null,
        email: null,
        name: null,
        phone: null,
        role: null,
        permissions: [] as string[],
        user: null as AuthUser | null,
      };
    }

    const resolvedName = user.profile?.name || name || user.name || "";
    const resolvedEmail = user.email || "";
    const resolvedPhone = user.profile?.phone || "";
    const permissions = parsedPermissions.length > 0 ? parsedPermissions : (user.permissions || []);

    if (resolvedName && !name) {
      try {
        localStorage.setItem("name", resolvedName);
      } catch (e) {
        console.error(e);
      }
    }

    return {
      token: null,
      email: resolvedEmail || null,
      name: resolvedName || null,
      phone: resolvedPhone || null,
      role: role || null,
      permissions,
      user,
    };
  } catch (error) {
    console.error("Failed to load auth from localStorage:", error);
    return {
      token: null,
      email: null,
      name: null,
      phone: null,
      role: null,
      permissions: [] as string[],
      user: null as AuthUser | null,
    };
  }
};

const initialAuth = getStoredAuth();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialAuth.user,
  token: initialAuth.token,
  email: initialAuth.email,
  name: initialAuth.name,
  phone: initialAuth.phone,
  role: initialAuth.role,
  permissions: initialAuth.permissions,
  // Status login ditentukan dari data user yang tersimpan (cookie HttpOnly dikelola otomatis oleh browser)
  isAuthenticated: Boolean(initialAuth.user && (initialAuth.user.email || initialAuth.user.id)),

  hasPermission: (permission: string) => {
    return get().hasAnyPermission([permission]);
  },

  hasAnyPermission: (requiredPermissions: string[]) => {
    const currentRole = get().role?.toLowerCase();
    if (currentRole === "owner") {
      return true;
    }
    const currentPerms = get().permissions;
    return requiredPermissions.some((p) => currentPerms.includes(p));
  },

  setAuth: (token: string, user: AuthUser) => {
    const { email, name, phone, role, permissions, updatedUser } =
      persistAuthData(token, user);

    set({
      token,
      email,
      name,
      phone,
      role,
      permissions,
      user: updatedUser,
      isAuthenticated: true,
    });
  },

  setUser: (user: AuthUser | null) => {
    if (user) {
      const currentToken = get().token;
      const { email, name, phone, role, permissions, updatedUser } =
        persistAuthData(currentToken, user);

      set({
        user: updatedUser,
        email,
        name,
        phone,
        role,
        permissions,
        isAuthenticated: true,
      });
    } else {
      clearStorageAuth();
      set({
        user: null,
        email: null,
        name: null,
        phone: null,
        role: null,
        permissions: [],
        isAuthenticated: false,
      });
    }
  },

  setToken: (token: string | null) => {
    set({ token, isAuthenticated: Boolean(token) });
  },

  logout: () => {
    clearStorageAuth();
    set({
      token: null,
      user: null,
      email: null,
      name: null,
      phone: null,
      role: null,
      permissions: [],
      isAuthenticated: false,
    });
  },
}));
