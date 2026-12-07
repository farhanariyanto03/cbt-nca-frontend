import type {
  Control,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
  FieldErrors,
} from "react-hook-form";
import { useFieldArray } from "react-hook-form";
import { CalendarRange, Plus, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import type { TeachingScheduleFormValues } from "../../schemas/teaching-schedule.schema";
import type { ClassType } from "../../types/teaching-schedule.types";

export interface BatchScheduleFieldsProps {
  control: Control<TeachingScheduleFormValues>;
  register: UseFormRegister<TeachingScheduleFormValues>;
  setValue: UseFormSetValue<TeachingScheduleFormValues>;
  watch: UseFormWatch<TeachingScheduleFormValues>;
  errors: FieldErrors<TeachingScheduleFormValues>;
  todayIso: string;
  selectedClassType: ClassType;
}

export function BatchScheduleFields({
  control,
  register,
  setValue,
  watch,
  errors,
  todayIso,
  selectedClassType,
}: BatchScheduleFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "schedules",
  });

  return (
    <div className="md:col-span-2 space-y-4 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 p-3.5 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-purple-100 dark:border-purple-900/40 pb-3">
        <div>
          <h3 className="text-sm font-bold text-purple-950 dark:text-purple-200 flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-purple-600 shrink-0" />
            Daftar Tanggal Jadwal Sekaligus
          </h3>
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
            Tambahkan tanggal dan jam pertemuan satu per satu untuk dimasukkan bersamaan ke sistem.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            append({
              teaching_date: todayIso,
              start_time: "08:30",
              end_time: "10:00",
              room_or_link: "",
              class_type: selectedClassType,
              title: "",
            })
          }
          className="rounded-xl border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-100 cursor-pointer text-xs font-semibold gap-1.5 self-start sm:self-auto shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah Tanggal
        </Button>
      </div>

      {errors.schedules?.message && (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
          <X className="h-3 w-3 shrink-0" />
          {errors.schedules.message}
        </p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => {
          return (
            <div
              key={field.id}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs"
            >
              {/* Header on Mobile: Index number + Delete button */}
              <div className="flex items-center justify-between sm:justify-start gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {index + 1}
                </span>
                <span className="sm:hidden text-xs font-semibold text-slate-500">
                  Pertemuan ke-{index + 1}
                </span>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="sm:hidden p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition cursor-pointer"
                    title="Hapus baris ini"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Tanggal */}
              <div className="w-full sm:w-44">
                <DatePickerInput
                  value={watch(`schedules.${index}.teaching_date`)}
                  onChange={(val) =>
                    setValue(`schedules.${index}.teaching_date`, val, {
                      shouldValidate: true,
                    })
                  }
                  placeholder="YYYY-MM-DD"
                  className="h-9 text-xs rounded-lg"
                />
              </div>

              {/* Jam Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 flex-1 w-full">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-medium w-12 sm:w-auto shrink-0">
                    Mulai:
                  </span>
                  <Input
                    type="time"
                    {...register(`schedules.${index}.start_time`)}
                    className="h-9 text-xs font-mono rounded-lg flex-1"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-medium w-12 sm:w-auto shrink-0">
                    Selesai:
                  </span>
                  <Input
                    type="time"
                    {...register(`schedules.${index}.end_time`)}
                    className="h-9 text-xs font-mono rounded-lg flex-1"
                  />
                </div>
              </div>

              {/* Desktop Delete button */}
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition cursor-pointer shrink-0"
                  title="Hapus baris ini"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BatchScheduleFields;
