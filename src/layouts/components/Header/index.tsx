import { Menu, ChevronLeft, ChevronRight } from "lucide-react";
import { useSidebarStore } from "@/store/sidebar.store";
import { UserDropdown } from "./UserDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const { toggleIsOpen, isCollapsed, toggleIsCollapsed } = useSidebarStore();

  return (
    <header
      className={`fixed top-0 right-0 z-40 h-20 border-b border-slate-100 bg-white transition-all duration-300 ease-in-out left-0 dark:border-slate-800 dark:bg-slate-900 ${isCollapsed ? "lg:left-16" : "lg:left-72"
        }`}
    >
      <div className="flex h-full items-center gap-3 px-4 sm:px-4 lg:px-6">
        {/* Toggle Button for Mobile View */}
        <button
          onClick={toggleIsOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Toggle Collapse Button for Desktop View */}
        <button
          onClick={toggleIsCollapsed}
          className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:inline-flex cursor-pointer"
          aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
          title={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>

        {/* Search Bar */}
        <div className="hidden min-w-0 flex-1 items-center lg:flex">
          <div className="relative w-full max-w-xl">
            <SearchIcon />
            <input
              type="text"
              placeholder="Cari menu, laporan, atau karyawan..."
              className="h-11 w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:border-blue-500 dark:focus:bg-slate-800 dark:focus:ring-blue-900/30"
            />
          </div>
        </div>

        {/* Right Header Navigation */}
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}
