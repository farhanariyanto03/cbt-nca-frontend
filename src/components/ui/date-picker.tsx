"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function formatDateToIso(date: Date | undefined) {
  if (!date || isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDate(date: Date | undefined) {
  if (!date) return false;
  return !isNaN(date.getTime());
}

export interface DatePickerInputProps {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
}

export function DatePickerInput({
  id = "date-picker-input",
  value = "",
  onChange,
  placeholder = "YYYY-MM-DD",
  error = false,
  className = "",
  inputClassName = "",
  disabled = false,
}: DatePickerInputProps) {
  const [open, setOpen] = React.useState(false);
  const selectedDate = React.useMemo(() => {
    if (!value) return undefined;
    const d = new Date(value);
    return isValidDate(d) ? d : undefined;
  }, [value]);

  const [month, setMonth] = React.useState<Date | undefined>(() => selectedDate || new Date());

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && selectedDate) {
      setMonth(selectedDate);
    }
  };

  const handleSelectDate = (date: Date | undefined) => {
    if (date) {
      const formatted = formatDateToIso(date);
      onChange(formatted);
      setOpen(false);
    }
  };

  const heightClass = className.split(" ").find((c) => c.startsWith("h-")) || "";

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div className={cn("relative flex items-center w-full", className)}>
        <PopoverTrigger
          render={
            <div className="relative w-full cursor-pointer">
              <Input
                id={id}
                type="text"
                disabled={disabled}
                value={value}
                placeholder={placeholder}
                onClick={() => !disabled && setOpen(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange(val);
                  const d = new Date(val);
                  if (isValidDate(d)) {
                    setMonth(d);
                  }
                }}
                onKeyDown={(e) => {
                  if (disabled) return;
                  if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setOpen(true);
                  }
                }}
                className={cn(
                  "h-10 pr-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 cursor-pointer shadow-xs",
                  heightClass,
                  error && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100",
                  disabled && "opacity-50 cursor-not-allowed pointer-events-none",
                  inputClassName
                )}
              />
              <span
                id={`${id}-trigger`}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
              >
                <CalendarIcon className="h-4 w-4" />
                <span className="sr-only">Select date</span>
              </span>
            </div>
          }
        />
        <PopoverContent
          className="w-auto p-0 border-0 shadow-xl"
          align="start"
          sideOffset={8}
        >
          <Calendar
            mode="single"
            selected={selectedDate}
            month={month}
            onMonthChange={setMonth}
            onSelect={handleSelectDate}
            captionLayout="dropdown"
          />
        </PopoverContent>
      </div>
    </Popover>
  );
}

export const DatePicker = DatePickerInput;
