import type { UseFormRegister, UseFormSetValue, FieldErrors } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/ui/date-picker";
import { FormField } from "./FormField";
import type { TeachingScheduleFormValues } from "../../schemas/teaching-schedule.schema";

export interface SingleScheduleFieldsProps {
  register: UseFormRegister<TeachingScheduleFormValues>;
  setValue: UseFormSetValue<TeachingScheduleFormValues>;
  teachingDate?: string | null;
  durationText?: string | null;
  todayIso: string;
  errors: FieldErrors<TeachingScheduleFormValues>;
}

export function SingleScheduleFields({
  register,
  setValue,
  teachingDate,
  durationText,
  todayIso,
  errors,
}: SingleScheduleFieldsProps) {
  return (
    <>
      {/* Tanggal Mengajar */}
      <FormField label="Tanggal Mengajar" required error={errors.teaching_date?.message}>
        <DatePickerInput
          id="teaching_date"
          value={teachingDate || todayIso}
          onChange={(val) => setValue("teaching_date", val, { shouldValidate: true })}
          placeholder="YYYY-MM-DD"
          className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
        />
      </FormField>

      {/* Jam Mulai & Selesai (Responsive grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormField label="Jam Mulai" required error={errors.start_time?.message}>
          <Input
            id="start_time"
            type="time"
            {...register("start_time")}
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-mono ${
              errors.start_time ? "border-red-500" : ""
            }`}
          />
        </FormField>

        <FormField label="Jam Selesai" required error={errors.end_time?.message}>
          <Input
            id="end_time"
            type="time"
            {...register("end_time")}
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-mono ${
              errors.end_time ? "border-red-500" : ""
            }`}
          />
        </FormField>
      </div>

      {/* Durasi Info jika valid */}
      {durationText && (
        <div className="md:col-span-2 -mt-2">
          <span className="text-[11.5px] font-medium text-blue-600 dark:text-blue-400 bg-blue-50/60 dark:bg-blue-950/40 px-3 py-1 rounded-lg border border-blue-100 dark:border-blue-900/40">
            Estimasi Durasi Kelas: <strong>{durationText}</strong>
          </span>
        </div>
      )}
    </>
  );
}

export default SingleScheduleFields;
