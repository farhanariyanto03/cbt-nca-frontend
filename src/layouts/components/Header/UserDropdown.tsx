import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Laptop, LogOut, Moon, Sun, User, Receipt } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useThemeStore, type Theme } from "@/store/theme.store";
import { useIsStudent } from "@/hooks/useIsStudent";
import { useIsParent } from "@/hooks/useIsParent";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useLogout } from "@/features/auth/hooks/useAuth";

export function UserDropdown() {
  const [showProfile, setShowProfile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const navigate = useNavigate();
  const isStudent = useIsStudent();
  const isParent = useIsParent();
  const { hasPermission } = useHasPermission();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();

  useEffect(() => {
    if (!showProfile) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowProfile(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showProfile]);

  const handleLogout = () => {
    setShowProfile(false);
    queryClient.clear();
    logoutMutation.mutate();
  };

  const handleEditProfile = () => {
    setShowProfile(false);
    navigate(isStudent ? "/student/profile" : isParent ? "/parent/profile" : "/profile");
  };

  const handleTagihan = () => {
    setShowProfile(false);
    navigate(isParent ? "/parent/invoices" : "/student/invoices");
  };

  const username = user?.username || user?.name || user?.email?.split("@")[0] || "Admin";
  const userName = user?.profile?.name || user?.name || username;
  const userRole =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name || "Administrator";

  const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Laptop },
  ];

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setShowProfile(!showProfile)}
        className="flex items-center gap-3 rounded-full bg-white px-2.5 py-2 transition hover:border-slate-100 hover:ring-4 hover:ring-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-100 dark:bg-slate-900 dark:hover:ring-slate-800 dark:focus:ring-slate-800 cursor-pointer"
      >
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-4 ring-slate-50 dark:bg-slate-800 dark:ring-slate-800">
          <User className="h-5 w-5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        </div>
        <div className="hidden text-left md:block">
          <p className="text-sm font-semibold leading-none text-slate-900 dark:text-slate-100">
            {username}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {userRole}
          </p>
        </div>
        <ChevronDown
          className={`hidden h-4 w-4 text-slate-500 transition-transform duration-200 dark:text-slate-400 md:block ${showProfile ? "rotate-180" : ""
            }`}
        />
      </button>

      {showProfile && (
        <div className="absolute right-0 z-20 mt-3 w-72 sm:w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.14)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
            <div className="px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {userName}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {userRole}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Theme Switcher */}
            <div className="border-t border-slate-100 px-5 py-3 dark:border-slate-800">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Tema Tampilan
              </p>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = theme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setTheme(opt.value)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-medium transition-all cursor-pointer ${isSelected
                          ? "bg-white text-blue-700 shadow-xs dark:bg-slate-900 dark:text-blue-400"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 p-2 dark:border-slate-800">
              <ActionItem
                icon={User}
                title="Edit profile"
                onClick={handleEditProfile}
              />
              {(isStudent || isParent) && hasPermission("invoices.menu") && (
                <ActionItem
                  icon={Receipt}
                  title={isParent ? "Tagihan Anak" : "Tagihan Saya"}
                  onClick={handleTagihan}
                />
              )}
            </div>

            <div className="border-t border-slate-100 p-2 dark:border-slate-800">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60 cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
                Keluar
              </button>
            </div>
          </div>
      )}
    </div>
  );
}

function ActionItem({
  icon: Icon,
  title,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60 cursor-pointer"
    >
      <Icon className="h-4.5 w-4.5 text-slate-500 dark:text-slate-400" />
      {title}
    </button>
  );
}
