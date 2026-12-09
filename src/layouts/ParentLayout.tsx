import { Outlet as PageContent, Navigate, Link, NavLink } from "react-router-dom";
import { ClipboardCheck, FileQuestion, Receipt } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useIsParent } from "@/hooks/useIsParent";
import { useIsStudent } from "@/hooks/useIsStudent";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserDropdown } from "@/layouts/components/Header/UserDropdown";

export function ParentLayout() {
  const { isAuthenticated, token, logout } = useAuthStore();
  const isParent = useIsParent();
  const isStudent = useIsStudent();

  const storedToken =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Tidak login → ke halaman login
  if (!isAuthenticated || !token || !storedToken) {
    if (isAuthenticated || token) logout();
    return <Navigate to="/login" replace />;
  }

  // Bukan parent → ke dashboard masing-masing
  if (!isParent) {
    return <Navigate to={isStudent ? "/student" : "/dashboard"} replace />;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar */}
      <header className="fixed inset-x-0 top-0 z-40 h-16 sm:h-20 border-b border-slate-100 bg-white/95 backdrop-blur-md transition-all duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto w-full">
          {/* Brand Logo */}
          <Link
            to="/parent/dashboard"
            className="flex items-center shrink-0 hover:opacity-90 transition-opacity"
          >
            <img
              src="/icons/logo1.png"
              alt="NCA CBT"
              className="h-10 sm:h-16 w-auto object-contain dark:hidden"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const parent = e.currentTarget.parentElement;
                if (parent && !parent.querySelector(".fallback-brand")) {
                  const span = document.createElement("span");
                  span.className =
                    "fallback-brand text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400 tracking-wider";
                  span.innerText = "NCA CBT";
                  parent.appendChild(span);
                }
              }}
            />
            <img
              src="/icons/logo4.png"
              alt="NCA CBT"
              className="hidden h-10 sm:h-16 w-auto object-contain dark:block"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const parent = e.currentTarget.parentElement;
                if (parent && !parent.querySelector(".fallback-brand")) {
                  const span = document.createElement("span");
                  span.className =
                    "fallback-brand text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400 tracking-wider";
                  span.innerText = "NCA CBT";
                  parent.appendChild(span);
                }
              }}
            />
          </Link>

          {/* Desktop Navigation Links (Hanya tampil di Desktop & Tablet >= md) */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLink
              to="/parent/dashboard"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                }`
              }
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Rekap Ujian</span>
            </NavLink>

            <NavLink
              to="/parent/practices"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                }`
              }
            >
              <FileQuestion className="h-4 w-4" />
              <span>Rekap Latihan Soal</span>
            </NavLink>

            <NavLink
              to="/parent/invoices"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
                    : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
                }`
              }
            >
              <Receipt className="h-4 w-4" />
              <span>Tagihan / SPP</span>
            </NavLink>
          </nav>

          {/* Right Header Navigation: ThemeToggle & UserDropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <ThemeToggle />
            <UserDropdown />
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-20 pb-28 sm:px-6 sm:pt-24 sm:pb-12 lg:px-8">
        <div className="mx-auto max-w-[1440px] w-full">
          <PageContent />
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (Hanya tampil di Mobile < md) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur-xl px-6 py-2.5 shadow-[0_-6px_25px_rgba(0,0,0,0.08)] dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_-6px_25px_rgba(0,0,0,0.35)]">
        <div className="flex items-center justify-around max-w-sm mx-auto gap-4">
          <NavLink
            to="/parent/dashboard"
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1.5 py-1 rounded-2xl transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex h-9 w-16 items-center justify-center rounded-2xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shadow-2xs"
                      : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <span
                  className={`text-xs font-bold tracking-tight transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Rekap Ujian
                </span>
              </>
            )}
          </NavLink>

          <NavLink
            to="/parent/practices"
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1.5 py-1 rounded-2xl transition-all active:scale-95 cursor-pointer ${
                isActive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`flex h-9 w-16 items-center justify-center rounded-2xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shadow-2xs"
                      : "bg-transparent text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <FileQuestion className="h-5 w-5" />
                </div>
                <span
                  className={`text-xs font-bold tracking-tight transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Latihan Soal
                </span>
              </>
            )}
          </NavLink>

          <NavLink
            to="/parent/invoices"
            className="group relative flex flex-1 flex-col items-center justify-center gap-1 py-1 text-[11px] font-semibold transition-all duration-200"
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-2xl transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                      : "text-slate-400 group-hover:bg-slate-100 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:bg-slate-800 dark:group-hover:text-slate-200"
                  }`}
                >
                  <Receipt className="h-4.5 w-4.5" />
                </span>
                <span
                  className={`transition-colors ${
                    isActive
                      ? "text-blue-600 dark:text-blue-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Tagihan
                </span>
              </>
            )}
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export default ParentLayout;
