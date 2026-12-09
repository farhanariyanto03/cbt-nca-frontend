import { useEffect } from "react";
import { Outlet as PageContent, Navigate, useNavigate } from "react-router-dom";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { useSidebarStore } from "@/store/sidebar.store";
import { useAuthStore } from "@/store/auth.store";
import { useIsStudent } from "@/hooks/useIsStudent";
import { useIsParent } from "@/hooks/useIsParent";

export function DashboardLayout() {
  const { isCollapsed } = useSidebarStore();
  const { isAuthenticated, token, logout } = useAuthStore();
  const isStudent = useIsStudent();
  const isParent = useIsParent();
  const navigate = useNavigate();

  // Listen to storage changes (e.g. if token is deleted from DevTools or another tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "token" && !e.newValue) {
        logout();
        navigate("/login", { replace: true });
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [logout, navigate]);

  // If token is absent in state or storage, ensure complete logout and redirect
  const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (!isAuthenticated || !token || !storedToken) {
    if (isAuthenticated || token) {
      logout();
    }
    return <Navigate to="/login" replace />;
  }

  // Student & Parent tidak boleh masuk layout admin
  if (isStudent) {
    return <Navigate to="/student" replace />;
  }
  if (isParent) {
    return <Navigate to="/parent" replace />;
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />

      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-300 ease-in-out ${isCollapsed ? "lg:ml-16" : "lg:ml-72"
          }`}
      >
        <Header />
        <main className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-24 sm:px-4 lg:px-10">
          <div className="mx-auto">
            <PageContent />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
