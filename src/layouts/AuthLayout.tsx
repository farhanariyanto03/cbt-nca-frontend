import { Outlet as PageContent, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { useIsStudent } from "@/hooks/useIsStudent";

export function AuthLayout() {
  const { isAuthenticated } = useAuthStore();
  const isStudent = useIsStudent();

  // Redirect kalau sudah login — student ke /student, admin ke /dashboard
  if (isAuthenticated) {
    return <Navigate to={isStudent ? "/student" : "/dashboard"} replace />;
  }

  return <PageContent />;
}

export default AuthLayout;
