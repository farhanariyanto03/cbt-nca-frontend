import { CheckSquare, Square, Search } from "lucide-react";

type ExamStudentToolbarProps = {
  search: string;
  onSearchChange: (search: string) => void;
  selectedFilter: "all" | "assigned" | "unassigned";
  onFilterChange: (filter: "all" | "assigned" | "unassigned") => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  totalFilteredCount: number;
  totalSelectedCount: number;
};

export function ExamStudentToolbar({
  search,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  onSelectAll,
  onDeselectAll,
  totalFilteredCount,
  totalSelectedCount,
}: ExamStudentToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
      {/* Search Input & Status Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama siswa, email, atau no. telp..."
            className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
        </div>

        {/* Filter Pills */}
        <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 shrink-0">
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              selectedFilter === "all"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("assigned")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              selectedFilter === "assigned"
                ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Diberi Akses
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("unassigned")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
              selectedFilter === "unassigned"
                ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Belum Akses
          </button>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">

        <button
          type="button"
          onClick={onSelectAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition cursor-pointer"
        >
          <CheckSquare className="h-3.5 w-3.5 text-blue-600" />
          Pilih Semua ({totalFilteredCount})
        </button>

        {totalSelectedCount > 0 && (
          <button
            type="button"
            onClick={onDeselectAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:border-rose-900/60 dark:hover:text-rose-400 transition cursor-pointer"
          >
            <Square className="h-3.5 w-3.5" />
            Batalkan Semua
          </button>
        )}
      </div>
    </div>
  );
}
