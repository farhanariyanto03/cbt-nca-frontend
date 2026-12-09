import { Outlet as PageContent, Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { useIsStudent } from "@/hooks/useIsStudent";
import { useIsParent } from "@/hooks/useIsParent";

export function AuthLayout() {
  const { isAuthenticated } = useAuthStore();
  const isStudent = useIsStudent();
  const isParent = useIsParent();

  // Redirect kalau sudah login — student ke /student, parent ke /parent, admin ke /dashboard
  if (isAuthenticated) {
    return (
      <Navigate
        to={isStudent ? "/student" : isParent ? "/parent" : "/dashboard"}
        replace
      />
    );
  }

  return <PageContent />;
}

export default AuthLayout;
