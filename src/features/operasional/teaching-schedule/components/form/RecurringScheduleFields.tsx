import type { UseFormSetValue, FieldErrors } from "react-hook-form";
import {
  Repeat,
  CheckCircle2,
  Copy,
  Trash2,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "./FormField";
import type { TeachingScheduleFormValues } from "../../schemas/teaching-schedule.schema";
import type { ClassType, RecurringDayItem } from "../../types/teaching-schedule.types";

const DAY_OPTIONS = [
  { key: "monday", label: "Senin" },
  { key: "tuesday", label: "Selasa" },
  { key: "wednesday", label: "Rabu" },
  { key: "thursday", label: "Kamis" },
  { key: "friday", label: "Jumat" },
  { key: "saturday", label: "Sabtu" },
  { key: "sunday", label: "Minggu" },
];

export interface RecurringScheduleFieldsProps {
  setValue: UseFormSetValue<TeachingScheduleFormValues>;
  startDate?: string | null;
  endDate?: string | null;
  recurringDays: RecurringDayItem[];
  estimatedRecurringCount: number;
  todayIso: string;
  defaultStartTime?: string | null;
  defaultEndTime?: string | null;
  selectedClassType: ClassType;
  errors: FieldErrors<TeachingScheduleFormValues>;
}

export function RecurringScheduleFields({
  setValue,
  startDate,
  endDate,
  recurringDays,
  estimatedRecurringCount,
  todayIso,
  defaultStartTime = "08:30",
  defaultEndTime = "10:00",
  selectedClassType,
  errors,
}: RecurringScheduleFieldsProps) {
  // Toggle day selection
  const handleToggleDay = (dayKey: string) => {
    const existingIndex = recurringDays.findIndex(
      (d) => d.day.toLowerCase() === dayKey.toLowerCase()
    );
    if (existingIndex > -1) {
      const updated = recurringDays.filter((_, idx) => idx !== existingIndex);
      setValue("days", updated, { shouldValidate: true });
    } else {
      const updated = [
        ...recurringDays,
        {
          day: dayKey,
          start_time: defaultStartTime || "08:30",
          end_time: defaultEndTime || "10:00",
          class_type: selectedClassType,
          room_or_link: "",
        },
      ];
      setValue("days", updated, { shouldValidate: true });
    }
  };

  // Copy time from first day to all other days
  const handleCopyFirstDayTimeToAll = () => {
    if (recurringDays.length === 0) return;
    const firstTime = recurringDays[0];
    const updated = recurringDays.map((d) => ({
      ...d,
      start_time: firstTime.start_time,
      end_time: firstTime.end_time,
    }));
    setValue("days", updated, { shouldValidate: true });
  };

  return (
    <div className="md:col-span-2 space-y-4 rounded-xl border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/30 dark:bg-indigo-950/20 p-3.5 sm:p-5">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-indigo-100 dark:border-indigo-900/40 pb-3">
        <div>
          <h3 className="text-sm font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
            <Repeat className="h-4 w-4 text-indigo-600 shrink-0" />
            Konfigurasi Jadwal Berulang Mingguan
          </h3>
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
            Sistem akan otomatis membuat jadwal untuk hari yang dipilih selama periode tanggal yang ditentukan.
          </p>
        </div>
        {estimatedRecurringCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            {estimatedRecurringCount} Pertemuan Akan Dibuat
          </span>
        )}
      </div>

      {/* Rentang Periode Tanggal */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        <FormField label="Tanggal Mulai Periode" required error={errors.start_date?.message}>
          <DatePickerInput
            id="start_date"
            value={startDate || todayIso}
            onChange={(val) => setValue("start_date", val, { shouldValidate: true })}
            placeholder="YYYY-MM-DD"
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
          />
        </FormField>

        <FormField label="Tanggal Berakhir Periode" required error={errors.end_date?.message}>
          <DatePickerInput
            id="end_date"
            value={endDate || ""}
            onChange={(val) => setValue("end_date", val, { shouldValidate: true })}
            placeholder="YYYY-MM-DD"
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
          />
        </FormField>
      </div>

      {/* Pemilihan Hari-Hari */}
      <div className="space-y-2">
        <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Pilih Hari Pelaksanaan <span className="text-red-400">*</span>
        </Label>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {DAY_OPTIONS.map((day) => {
            const isSelected = recurringDays.some(
              (d) => d.day.toLowerCase() === day.key.toLowerCase()
            );
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => handleToggleDay(day.key)}
                className={`px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-300"
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>
        {errors.days?.message && (
          <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500 mt-1">
            <X className="h-3 w-3 shrink-0" />
            {errors.days.message}
          </p>
        )}
      </div>

      {/* Rincian Jam per Hari yang Dipilih */}
      {recurringDays.length > 0 && (
        <div className="space-y-3 pt-2">
          {/* Subheader: Responsive wrap */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Rincian Jam Pelaksanaan ({recurringDays.length} Hari Dipilih)
            </span>
            {recurringDays.length > 1 && (
              <button
                type="button"
                onClick={handleCopyFirstDayTimeToAll}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer self-start sm:self-auto"
              >
                <Copy className="h-3 w-3" />
                Salin Jam Hari Pertama ke Semua Hari
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {recurringDays.map((dayConfig, idx) => {
              const dayLabel =
                DAY_OPTIONS.find((d) => d.key === dayConfig.day)?.label || dayConfig.day;
              return (
                <div
                  key={dayConfig.day}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs"
                >
                  {/* Top Bar on Mobile: Day Badge + Delete button */}
                  <div className="flex items-center justify-between sm:w-28 shrink-0">
                    <span className="inline-flex items-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                      {dayLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleDay(dayConfig.day)}
                      className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      title={`Hapus hari ${dayLabel}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Jam Inputs: 1 col on small mobile, 2 col on sm and up */}
                  <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3 flex-1 w-full">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 font-medium w-12 sm:w-auto shrink-0">
                        Mulai:
                      </span>
                      <Input
                        type="time"
                        value={dayConfig.start_time}
                        onChange={(e) => {
                          const updated = [...recurringDays];
                          updated[idx].start_time = e.target.value;
                          setValue("days", updated, { shouldValidate: true });
                        }}
                        className="h-9 text-xs font-mono rounded-lg flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 font-medium w-12 sm:w-auto shrink-0">
                        Selesai:
                      </span>
                      <Input
                        type="time"
                        value={dayConfig.end_time}
                        onChange={(e) => {
                          const updated = [...recurringDays];
                          updated[idx].end_time = e.target.value;
                          setValue("days", updated, { shouldValidate: true });
                        }}
                        className="h-9 text-xs font-mono rounded-lg flex-1"
                      />
                    </div>
                  </div>

                  {/* Desktop Delete button */}
                  <button
                    type="button"
                    onClick={() => handleToggleDay(dayConfig.day)}
                    className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition cursor-pointer shrink-0"
                    title={`Hapus hari ${dayLabel}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default RecurringScheduleFields;
