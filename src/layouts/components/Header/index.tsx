import { useEffect, useState } from "react";
import { Menu, ChevronLeft, ChevronRight, Calendar, Clock } from "lucide-react";
import { useSidebarStore } from "@/store/sidebar.store";
import { UserDropdown } from "./UserDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const { toggleIsOpen, isCollapsed, toggleIsCollapsed } = useSidebarStore();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fullDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const shortDate = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timeString = now
    .toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    .replace(/\./g, ":");

  return (
    <header
      className={`fixed top-0 right-0 z-40 h-20 border-b border-slate-100 bg-white transition-all duration-300 ease-in-out left-0 dark:border-slate-800 dark:bg-slate-900 ${
        isCollapsed ? "lg:left-16" : "lg:left-72"
      }`}
    >
      <div className="flex h-full items-center gap-3 px-4 sm:px-4 lg:px-6">
        {/* Toggle Button for Mobile View */}
        <button
          onClick={toggleIsOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 shrink-0"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Toggle Collapse Button for Desktop View */}
        <button
          onClick={toggleIsCollapsed}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:inline-flex cursor-pointer shrink-0"
          aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
          title={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>

        {/* Current Date & Live Clock */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-2.5 sm:px-3.5 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="hidden sm:inline truncate">{fullDate}</span>
            <span className="sm:hidden truncate">{shortDate}</span>
          </div>

          <div className="hidden xs:inline-flex sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-2.5 sm:px-3 py-2 text-xs font-semibold tabular-nums text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200">
            <Clock className="h-3.5 w-3.5 text-[#ff4810] shrink-0" />
            <span>{timeString}</span>
          </div>
        </div>

        {/* Right Header Navigation */}
        <div className="ml-auto flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
