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

const persistAuthData = (token: string | null, user: AuthUser) => {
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

  try {
    localStorage.removeItem("employee_name");
    if (token) localStorage.setItem("token", token);
    localStorage.setItem("email", email);
    localStorage.setItem("name", name);
    localStorage.setItem("phone", phone);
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

  try {
    localStorage.removeItem("employee_name");
    const token = localStorage.getItem("token");
    if (!token) {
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

    const email = localStorage.getItem("email");
    const name = localStorage.getItem("name");
    const phone = localStorage.getItem("phone");
    const role = localStorage.getItem("role");
    const storedPermissions = localStorage.getItem("permissions");
    const permissions: string[] = storedPermissions
      ? JSON.parse(storedPermissions)
      : [];

    const storedUser = localStorage.getItem("user");
    let user: AuthUser | null = null;
    if (storedUser) {
      try {
        user = JSON.parse(storedUser);
      } catch (e) {
        console.error("Failed to parse user from localStorage:", e);
      }
    }

    if (!user) {
      user = {
        email: email || "",
        name: name || "",
        role: role || "",
        permissions,
      };
    }

    // Sync localStorage with user.profile if available
    const resolvedName = user.profile?.name || name || user.name || "";
    const resolvedPhone = user.profile?.phone || phone || "";
    if (resolvedName && !name) {
      try {
        localStorage.setItem("name", resolvedName);
      } catch (e) {
        console.error(e);
      }
    }
    if (resolvedPhone && !phone) {
      try {
        localStorage.setItem("phone", resolvedPhone);
      } catch (e) {
        console.error(e);
      }
    }

    return {
      token,
      email: email || null,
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
  isAuthenticated: Boolean(initialAuth.token),

  hasPermission: (permission: string) => {
    return get().hasAnyPermission([permission]);
  },

  hasAnyPermission: (requiredPermissions: string[]) => {
    const currentRole = get().role?.toLowerCase();
    if (currentRole === "admin" || currentRole === "superadmin") {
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

      set((state) => ({
        user: updatedUser,
        email,
        name,
        phone,
        role,
        permissions,
        isAuthenticated: Boolean(state.token),
      }));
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
    try {
      if (token) {
        localStorage.setItem("token", token);
      } else {
        localStorage.removeItem("token");
      }
    } catch (e) {
      console.error("Failed to update token in localStorage:", e);
    }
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
