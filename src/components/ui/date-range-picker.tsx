"use client";

import * as React from "react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface DateRangePickerProps {
  value?: DateRange;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
  align?: "start" | "center" | "end";
  numberOfMonths?: number;
  disabled?: boolean;
  onClear?: () => void;
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Pilih Periode",
  className,
  align = "start",
  numberOfMonths = 2,
  disabled = false,
  onClear,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);

  const displayText = React.useMemo(() => {
    if (!value?.from) {
      return placeholder;
    }
    if (value.to) {
      const fromFormatted = format(value.from, "dd MMM yyyy", { locale: localeId });
      const toFormatted = format(value.to, "dd MMM yyyy", { locale: localeId });
      return `${fromFormatted} - ${toFormatted}`;
    }
    return format(value.from, "dd MMM yyyy", { locale: localeId });
  }, [value, placeholder]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            disabled={disabled}
            onClick={() => setOpen(!open)}
            className={cn(
              "inline-flex h-10 w-full sm:w-auto min-w-[230px] items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors cursor-pointer",
              disabled && "opacity-50 cursor-not-allowed pointer-events-none",
              className
            )}
          >
            <div className="inline-flex items-center gap-2 truncate">
              <CalendarIcon className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
              <span className="truncate">{displayText}</span>
            </div>
            {value?.from && onClear && (
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800 dark:hover:text-rose-400 transition"
                title="Hapus filter rentang tanggal"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        }
      />
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="range"
          defaultMonth={value?.from || new Date()}
          selected={value}
          onSelect={(range) => {
            onChange(range);
            if (range?.from && range?.to) {
              setOpen(false);
            }
          }}
          numberOfMonths={numberOfMonths}
        />
      </PopoverContent>
    </Popover>
  );
}

export default DateRangePicker;

