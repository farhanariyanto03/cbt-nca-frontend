"use client";

import * as React from "react";
import { CalendarIcon, Clock } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function parseDateTime(dateStr?: string | null): { date?: Date; hours: string; minutes: string; seconds: string } {
  if (!dateStr) {
    return { date: undefined, hours: "08", minutes: "00", seconds: "00" };
  }

  try {
    const cleanStr = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
    const d = new Date(cleanStr);
    if (isNaN(d.getTime())) {
      return { date: undefined, hours: "08", minutes: "00", seconds: "00" };
    }

    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");

    return { date: d, hours, minutes, seconds };
  } catch {
    return { date: undefined, hours: "08", minutes: "00", seconds: "00" };
  }
}

function formatToApiString(date: Date, hours: string, minutes: string, seconds: string = "00"): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const h = hours.padStart(2, "0");
  const m = minutes.padStart(2, "0");
  const s = seconds.padStart(2, "0");
  return `${year}-${month}-${day} ${h}:${m}:${s}`;
}

export interface DateTimePickerInputProps {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
  className?: string;
}

export function DateTimePickerInput({
  id = "datetime-picker-input",
  value = "",
  onChange,
  placeholder = "YYYY-MM-DD HH:mm:ss",
  error = false,
  className = "",
}: DateTimePickerInputProps) {
  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState<Date | undefined>(undefined);

  const { date: selectedDate, hours, minutes } = React.useMemo(
    () => parseDateTime(value),
    [value]
  );

  const displayValue = React.useMemo(() => {
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(value)) {
      return value;
    }
    try {
      const cleanStr = value.includes("T") ? value : value.replace(" ", "T");
      const d = new Date(cleanStr);
      if (isNaN(d.getTime())) return value;
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const h = String(d.getHours()).padStart(2, "0");
      const m = String(d.getMinutes()).padStart(2, "0");
      const s = String(d.getSeconds()).padStart(2, "0");
      return `${year}-${month}-${day} ${h}:${m}:${s}`;
    } catch {
      return value;
    }
  }, [value]);

  const currentMonth = month || selectedDate || new Date();

  const handleSelectDate = (newDate: Date | undefined) => {
    if (newDate) {
      const formatted = formatToApiString(newDate, hours, minutes, "00");
      onChange(formatted);
    }
  };

  const handleTimeChange = (newHours: string, newMinutes: string) => {
    const baseDate = selectedDate || new Date();
    const formatted = formatToApiString(baseDate, newHours, newMinutes, "00");
    onChange(formatted);
  };

  const handleSetNow = () => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    setMonth(now);
    onChange(formatToApiString(now, h, m, "00"));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={`relative flex items-center w-full ${className}`}>
        <PopoverTrigger
          render={
            <div className="relative w-full cursor-pointer">
              <Input
                id={id}
                type="text"
                readOnly
                value={displayValue}
                placeholder={placeholder}
                onClick={() => setOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
                    e.preventDefault();
                    setOpen(true);
                  }
                }}
                className={`h-10 pr-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 cursor-pointer ${
                  error ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                tabIndex={-1}
                id={`${id}-trigger`}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 p-0 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer pointer-events-none"
              >
                <CalendarIcon className="h-4 w-4" />
                <span className="sr-only">Pilih Tanggal & Waktu</span>
              </Button>
            </div>
          }
        />
        <PopoverContent
          className="w-auto p-0 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl bg-white dark:bg-slate-900 overflow-hidden"
          align="start"
          sideOffset={8}
        >
          <div className="flex flex-col">
            {/* Calendar */}
            <Calendar
              mode="single"
              selected={selectedDate}
              month={currentMonth}
              onMonthChange={setMonth}
              onSelect={handleSelectDate}
              captionLayout="dropdown"
              className="rounded-none border-0 shadow-none"
            />

            {/* Time Selector Bar */}
            <div className="border-t border-slate-100 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900/70 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-blue-500" />
                  <span>Waktu (Jam : Menit)</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleSetNow}
                  className="h-6 px-2 text-[11px] text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md cursor-pointer"
                >
                  Saat Ini
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {/* Hours Select */}
                <select
                  value={hours}
                  onChange={(e) => handleTimeChange(e.target.value, minutes)}
                  className="h-8 flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map((h) => (
                    <option key={h} value={h}>
                      {h} : 00
                    </option>
                  ))}
                </select>

                <span className="text-slate-400 font-bold">:</span>

                {/* Minutes Select */}
                <select
                  value={minutes}
                  onChange={(e) => handleTimeChange(hours, e.target.value)}
                  className="h-8 flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none cursor-pointer"
                >
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                {/* Quick Done button */}
                <Button
                  type="button"
                  size="xs"
                  onClick={() => setOpen(false)}
                  className="h-8 px-3 rounded-lg bg-blue-600 text-white hover:bg-blue-500 text-xs font-medium cursor-pointer"
                >
                  OK
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </div>
    </Popover>
  );
}
