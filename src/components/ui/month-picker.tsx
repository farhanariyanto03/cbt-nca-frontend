"use client";

import * as React from "react";
import { CalendarIcon, ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  INDONESIAN_MONTHS,
  formatMonthYear,
  parseYearMonth,
} from "./month-picker-utils";

export interface MonthPickerProps {
  id?: string;
  name?: string;
  /** Format "YYYY-MM" (contoh: "2026-10") */
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  /** Batas bulan minimal "YYYY-MM" */
  minDate?: string;
  /** Batas bulan maksimal "YYYY-MM" */
  maxDate?: string;
  /** Posisi popover: "start" | "center" | "end" */
  align?: "start" | "center" | "end";
  /** Ukuran tinggi trigger input: "default" (h-10) atau "sm" (h-9) */
  size?: "default" | "sm";
}

export function MonthPicker({
  id = "month-picker",
  name,
  value = "",
  onChange,
  placeholder = "Pilih Bulan",
  error = false,
  disabled = false,
  clearable = false,
  className = "",
  minDate,
  maxDate,
  align = "start",
  size = "default",
}: MonthPickerProps) {
  const [open, setOpen] = React.useState(false);

  const parsed = React.useMemo(() => parseYearMonth(value), [value]);

  const today = React.useMemo(() => new Date(), []);
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;
  const todayStr = `${todayYear}-${String(todayMonth).padStart(2, "0")}`;

  const [viewYear, setViewYear] = React.useState<number>(() => {
    return parsed?.year ?? todayYear;
  });

  const [viewMode, setViewMode] = React.useState<"month" | "year">("month");
  const [yearWindowStart, setYearWindowStart] = React.useState<number>(() => {
    const baseYear = parsed?.year ?? todayYear;
    return Math.floor(baseYear / 12) * 12;
  });

  // Sinkronkan viewYear saat popover dibuka tanpa menggunakan useEffect
  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      const activeYear = parsed?.year ?? todayYear;
      setViewYear(activeYear);
      setYearWindowStart(Math.floor(activeYear / 12) * 12);
      setViewMode("month");
    }
  };

  const displayLabel = React.useMemo(() => {
    return formatMonthYear(value);
  }, [value]);

  const handleSelectMonth = (monthValueStr: string) => {
    const formatted = `${viewYear}-${monthValueStr}`;
    onChange(formatted);
    setOpen(false);
  };

  const handleSelectCurrentMonth = () => {
    onChange(todayStr);
    setViewYear(todayYear);
    setOpen(false);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange("");
  };

  const isMonthDisabled = (monthValueStr: string): boolean => {
    const target = `${viewYear}-${monthValueStr}`;
    if (minDate && target < minDate) return true;
    if (maxDate && target > maxDate) return true;
    return false;
  };

  const yearRangeList = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => yearWindowStart + i);
  }, [yearWindowStart]);

  const sizeClasses = size === "sm" ? "h-9 text-xs px-2.5" : "h-10 text-[13px] px-3";

  return (
    <div className={cn("relative flex items-center w-full", className)}>
      {name && <input type="hidden" name={name} value={value || ""} />}

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <button
              type="button"
              id={id}
              disabled={disabled}
              className={cn(
                "group flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pr-10 text-left transition-all",
                sizeClasses,
                "hover:border-slate-300 dark:hover:border-slate-700",
                "focus-visible:outline-hidden focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 dark:focus-visible:ring-blue-900/30",
                disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
                error
                  ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100 dark:focus-visible:ring-red-900/30"
                  : ""
              )}
            >
              <span
                className={cn(
                  "truncate select-none",
                  !value
                    ? "text-slate-400 dark:text-slate-500 font-normal"
                    : "text-slate-900 dark:text-slate-100 font-medium"
                )}
              >
                {displayLabel || placeholder}
              </span>
            </button>
          }
        />

        {/* Action icons di sebelah kanan input */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 z-10">
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Hapus pilihan"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <CalendarIcon className="h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none transition-colors group-hover:text-slate-600" />
        </div>

        <PopoverContent
          className="w-[280px] p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl select-none"
          align={align}
          sideOffset={6}
        >
          {/* Header Navigasi */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                if (viewMode === "month") {
                  setViewYear((y) => y - 1);
                } else {
                  setYearWindowStart((y) => y - 12);
                }
              }}
              className="h-7 w-7 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title={viewMode === "month" ? "Tahun Sebelumnya" : "12 Tahun Sebelumnya"}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === "month" ? "year" : "month")}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-colors cursor-pointer"
              title={viewMode === "month" ? "Pilih Tahun" : "Kembali ke Pilih Bulan"}
            >
              <span>
                {viewMode === "month"
                  ? viewYear
                  : `${yearWindowStart} - ${yearWindowStart + 11}`}
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-slate-400 transition-transform duration-200",
                  viewMode === "year" && "rotate-180"
                )}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (viewMode === "month") {
                  setViewYear((y) => y + 1);
                } else {
                  setYearWindowStart((y) => y + 12);
                }
              }}
              className="h-7 w-7 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title={viewMode === "month" ? "Tahun Berikutnya" : "12 Tahun Berikutnya"}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Grid Konten: Bulan atau Tahun */}
          {viewMode === "month" ? (
            <div className="grid grid-cols-3 gap-1.5 py-2.5">
              {INDONESIAN_MONTHS.map((m) => {
                const monthStr = `${viewYear}-${m.value}`;
                const isSelected = value === monthStr;
                const isTodayMonth = todayStr === monthStr;
                const isDisabled = isMonthDisabled(m.value);

                return (
                  <button
                    key={m.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectMonth(m.value)}
                    title={m.label}
                    className={cn(
                      "h-9 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center cursor-pointer",
                      isDisabled && "opacity-30 cursor-not-allowed pointer-events-none",
                      isSelected
                        ? "bg-blue-600 text-white font-semibold shadow-xs hover:bg-blue-700"
                        : isTodayMonth
                        ? "text-blue-600 dark:text-blue-400 font-semibold ring-1 ring-blue-500/60 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100/70 dark:hover:bg-blue-900/50"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <span>{m.short}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5 py-2.5">
              {yearRangeList.map((y) => {
                const isSelected = parsed?.year === y;
                const isCurrentYear = todayYear === y;

                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setViewYear(y);
                      setViewMode("month");
                    }}
                    className={cn(
                      "h-9 rounded-xl text-xs font-medium transition-all flex items-center justify-center cursor-pointer",
                      isSelected
                        ? "bg-blue-600 text-white font-semibold shadow-xs hover:bg-blue-700"
                        : isCurrentYear
                        ? "text-blue-600 dark:text-blue-400 font-semibold ring-1 ring-blue-500/60 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100/70 dark:hover:bg-blue-900/50"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <span>{y}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Footer Quick Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11.5px]">
            {clearable && value ? (
              <button
                type="button"
                onClick={() => {
                  handleClear();
                  setOpen(false);
                }}
                className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors font-medium cursor-pointer"
              >
                Reset
              </button>
            ) : (
              <span className="text-slate-400 text-[11px]">
                {viewMode === "month" ? `${viewYear}` : "Pilih Tahun"}
              </span>
            )}

            <button
              type="button"
              onClick={handleSelectCurrentMonth}
              className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer px-1.5 py-0.5 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
            >
              Bulan Ini
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// Alias agar kompatibel dengan penamaan MonthPickerInput seperti DatePickerInput
export const MonthPickerInput = MonthPicker;
