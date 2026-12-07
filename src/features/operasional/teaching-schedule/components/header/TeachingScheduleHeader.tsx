import { useMemo } from "react";
import {
  Calendar,
  Plus,
  LayoutList,
  Layers,
  RotateCcw,
} from "lucide-react";
import type { DateRange } from "react-day-picker";
import { SearchInput } from "@/components/ui/search-input";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxCollection,
} from "@/components/ui/combobox";
import type { TeachingScheduleStatus } from "../../types/teaching-schedule.types";
import { useHasPermission } from "@/hooks/useHasPermission";

type FilterOption = {
  value: string;
  label: string;
};

const STATUS_FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "Semua Status" },
  { value: "scheduled", label: "Terjadwal" },
  { value: "ongoing", label: "Sedang Berlangsung" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

export interface TeachingScheduleHeaderProps {
  viewMode: "table" | "grouped";
  onViewModeChange: (mode: "table" | "grouped") => void;
  search: string;
  onSearchChange: (search: string) => void;
  statusFilter: TeachingScheduleStatus | "all";
  onStatusFilterChange: (status: TeachingScheduleStatus | "all") => void;
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  onCreate?: () => void;
}

export function TeachingScheduleHeader({
  viewMode,
  onViewModeChange,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  dateRange,
  onDateRangeChange,
  onResetFilters,
  hasActiveFilters,
  onCreate,
}: TeachingScheduleHeaderProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("teaching-schedules.create");

  const selectedStatus = useMemo(
    () =>
      STATUS_FILTER_OPTIONS.find((o) => o.value === statusFilter) ||
      STATUS_FILTER_OPTIONS[0],
    [statusFilter]
  );

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800">
      {/* Baris 1: Judul Utama & Tombol Tambah Jadwal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Jadwal Mengajar
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Kelola agenda kelas tatap muka & daring, jadwal berulang, tentor, dan modul bimbel
            </p>
          </div>
        </div>

        {canCreate && onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-3.5 text-xs font-bold text-white transition-all active:scale-[0.98] cursor-pointer shrink-0 shadow-sm shadow-blue-500/20 self-end sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Jadwal</span>
          </button>
        )}
      </div>

      {/* Baris 2: Filter Ringkas (Search + Status + Rentang Tanggal Bulan Ini + Reset) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Input Pencarian */}
        <div className="flex-1 min-w-[200px]">
          <SearchInput
            placeholder="Cari judul jadwal, nama tentor, program, atau modul..."
            value={search}
            onChange={onSearchChange}
          />
        </div>

        {/* Filter Status */}
        <div className="w-full sm:w-44 shrink-0">
          <Combobox<FilterOption>
            items={STATUS_FILTER_OPTIONS}
            value={selectedStatus}
            onValueChange={(item) => {
              onStatusFilterChange(
                (item?.value || "all") as TeachingScheduleStatus | "all"
              );
            }}
            itemToStringLabel={(item) => item?.label ?? ""}
            itemToStringValue={(item) => String(item?.value ?? "")}
          >
            <ComboboxInput
              placeholder="Semua Status"
              showTrigger
              className="h-10 text-xs rounded-xl"
            />
            <ComboboxContent>
              <ComboboxList>
                <ComboboxEmpty>Status tidak ditemukan</ComboboxEmpty>
                <ComboboxCollection>
                  {(item: FilterOption) => (
                    <ComboboxItem key={item.value} value={item} className="text-xs">
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        {/* Filter Rentang Tanggal (Date Range Picker) */}
        <div className="w-full sm:w-auto shrink-0">
          <DateRangePicker
            value={dateRange}
            onChange={onDateRangeChange}
            placeholder="Pilih Periode Tanggal"
            onClear={() => onDateRangeChange(undefined)}
          />
        </div>

        {/* Tombol Reset jika filter aktif */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/40 px-3.5 h-10 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors cursor-pointer shrink-0"
            title="Reset semua filter"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Baris 3: Tab Switcher Tampilan (Di Bawah Search, Full Width & Responsif) */}
      <div className="grid grid-cols-2 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-900/80 p-1 text-xs font-semibold shadow-2xs">
        <button
          type="button"
          onClick={() => onViewModeChange("table")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all cursor-pointer ${
            viewMode === "table"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <LayoutList className="h-4 w-4" />
          <span>Semua Sesi</span>
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange("grouped")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all cursor-pointer ${
            viewMode === "grouped"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Rangkaian Kelas</span>
        </button>
      </div>
    </div>
  );
}
