import type { UseFormRegister, UseFormSetValue, FieldErrors } from "react-hook-form";
import { MapPin, Video, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxCollection,
} from "@/components/ui/combobox";
import { FormField } from "./FormField";
import type { TeachingScheduleFormValues } from "../../schemas/teaching-schedule.schema";
import type { ClassType, TeachingSchedule } from "../../types/teaching-schedule.types";

export type ComboboxOption = {
  value: string;
  label: string;
};

export interface TeachingScheduleBaseFieldsProps {
  register: UseFormRegister<TeachingScheduleFormValues>;
  setValue: UseFormSetValue<TeachingScheduleFormValues>;
  selectedClassType: ClassType;
  selectedStatus?: string;
  selectedTentorOption: ComboboxOption | null;
  selectedProgramOption: ComboboxOption | null;
  selectedModulOption: ComboboxOption | null;
  selectedProgramId?: string;
  tentorOptions: ComboboxOption[];
  programOptions: ComboboxOption[];
  modulOptions: ComboboxOption[];
  isLoadingTentors: boolean;
  isLoadingPrograms: boolean;
  isLoadingModuls: boolean;
  modulsLength: number;
  isEditMode?: boolean;
  initialData?: TeachingSchedule | null;
  errors: FieldErrors<TeachingScheduleFormValues>;
}

export function TeachingScheduleBaseFields({
  register,
  setValue,
  selectedClassType,
  selectedStatus = "scheduled",
  selectedTentorOption,
  selectedProgramOption,
  selectedModulOption,
  selectedProgramId,
  tentorOptions,
  programOptions,
  modulOptions,
  isLoadingTentors,
  isLoadingPrograms,
  isLoadingModuls,
  modulsLength,
  isEditMode,
  initialData,
  errors,
}: TeachingScheduleBaseFieldsProps) {
  return (
    <>
      {/* Edit mode Recurring Group Info & Checkbox */}
      {isEditMode && initialData?.group_id && (
        <div className="md:col-span-2 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/70 dark:bg-purple-950/30 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-purple-900 dark:text-purple-200">
                  Bagian Dari Rangkaian Jadwal Berulang
                </span>
                <p className="text-purple-700 dark:text-purple-300 mt-0.5">
                  Sesi ini tergabung dalam satu kelompok jadwal. Anda dapat memilih untuk memperbarui sesi ini saja atau menyinkronkan data umum ke seluruh sesi yang belum selesai dalam kelompok ini.
                </p>
              </div>

              <label className="flex items-center gap-2.5 pt-1 text-slate-800 dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register("update_group")}
                  className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <span className="font-medium text-[12.5px]">
                  Terapkan pembaruan data umum (Tentor, Program, Modul, Judul, Tipe, Ruang/Link, Catatan) ke seluruh jadwal tersisa dalam kelompok ini
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Tipe Pelaksanaan Kelas (Offline / Online) */}
      <div className="md:col-span-2">
        <FormField label="Tipe Pelaksanaan Kelas" required error={errors.class_type?.message}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-0.5">
            <button
              type="button"
              onClick={() => setValue("class_type", "offline", { shouldValidate: true })}
              className={`flex items-center justify-center gap-2.5 h-10 rounded-xl border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                selectedClassType === "offline"
                  ? "border-2 border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Tatap Muka (Offline)</span>
            </button>

            <button
              type="button"
              onClick={() => setValue("class_type", "online", { shouldValidate: true })}
              className={`flex items-center justify-center gap-2.5 h-10 rounded-xl border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                selectedClassType === "online"
                  ? "border-2 border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <Video className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Daring (Online)</span>
            </button>
          </div>
        </FormField>
      </div>

      {/* Tentor Pengajar */}
      <FormField label="Tentor Pengajar" required error={errors.tentor_id?.message}>
        <Combobox<ComboboxOption>
          items={tentorOptions}
          value={selectedTentorOption}
          onValueChange={(item) => {
            setValue("tentor_id", item ? item.value : "", { shouldValidate: true });
          }}
          itemToStringLabel={(item) => item?.label ?? ""}
          itemToStringValue={(item) => String(item?.value ?? "")}
          filter={(item, query) => {
            const q = query.toLowerCase().trim();
            if (!q) return true;
            return item.label.toLowerCase().includes(q);
          }}
        >
          <ComboboxInput
            placeholder={isLoadingTentors ? "Memuat tentor..." : "Pilih tentor pengajar..."}
            showTrigger
            className={`h-10 text-[13px] rounded-xl ${errors.tentor_id ? "border-red-500" : ""}`}
          />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>Tentor tidak ditemukan</ComboboxEmpty>
              <ComboboxCollection>
                {(item: ComboboxOption) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FormField>

      {/* Program Belajar */}
      <FormField label="Program Belajar" required error={errors.program_id?.message}>
        <Combobox<ComboboxOption>
          items={programOptions}
          value={selectedProgramOption}
          onValueChange={(item) => {
            setValue("program_id", item ? item.value : "", { shouldValidate: true });
            setValue("modul_id", "");
          }}
          itemToStringLabel={(item) => item?.label ?? ""}
          itemToStringValue={(item) => String(item?.value ?? "")}
          filter={(item, query) => {
            const q = query.toLowerCase().trim();
            if (!q) return true;
            return item.label.toLowerCase().includes(q);
          }}
        >
          <ComboboxInput
            placeholder={isLoadingPrograms ? "Memuat program..." : "Pilih program belajar..."}
            showTrigger
            className={`h-10 text-[13px] rounded-xl ${errors.program_id ? "border-red-500" : ""}`}
          />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>Program tidak ditemukan</ComboboxEmpty>
              <ComboboxCollection>
                {(item: ComboboxOption) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FormField>

      {/* Modul Pembelajaran */}
      <FormField label="Modul Pembelajaran (Opsional)" error={errors.modul_id?.message}>
        <Combobox<ComboboxOption>
          items={modulOptions}
          value={selectedModulOption}
          onValueChange={(item) => {
            setValue("modul_id", item ? item.value : "");
          }}
          itemToStringLabel={(item) => item?.label ?? ""}
          itemToStringValue={(item) => String(item?.value ?? "")}
          filter={(item, query) => {
            const q = query.toLowerCase().trim();
            if (!q) return true;
            return item.label.toLowerCase().includes(q);
          }}
        >
          <ComboboxInput
            placeholder={
              !selectedProgramId
                ? "Pilih Program terlebih dahulu..."
                : isLoadingModuls
                ? "Memuat modul..."
                : modulsLength === 0
                ? "Tidak ada modul pada program ini"
                : "Pilih modul pembelajaran..."
            }
            showTrigger
            showClear
            className="h-10 text-[13px] rounded-xl"
          />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>Modul tidak ditemukan</ComboboxEmpty>
              <ComboboxCollection>
                {(item: ComboboxOption) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FormField>

      {/* Judul Jadwal Mengajar */}
      <FormField label="Judul Jadwal Mengajar" required error={errors.title?.message}>
        <Input
          id="title"
          {...register("title")}
          placeholder="Contoh: Pertemuan 1 - Pengenalan Aljabar Linear"
          className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
            errors.title ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
          }`}
        />
      </FormField>

      {/* Ruang Kelas / Tautan Meeting */}
      <FormField
        label={selectedClassType === "online" ? "Tautan Pertemuan Online (Zoom / Meet)" : "Ruang Kelas"}
        error={errors.room_or_link?.message}
      >
        <Input
          id="room_or_link"
          {...register("room_or_link")}
          placeholder={
            selectedClassType === "online"
              ? "Contoh: https://zoom.us/j/... atau Google Meet"
              : "Contoh: Ruang Kelas B-201 / Lab Komputer"
          }
          className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
            errors.room_or_link ? "border-red-500" : ""
          }`}
        />
      </FormField>

      {/* Status Jadwal */}
      <FormField label="Status Jadwal" required error={errors.status?.message}>
        <Combobox<ComboboxOption>
          items={[
            { value: "scheduled", label: "Terjadwal" },
            { value: "ongoing", label: "Sedang Berlangsung" },
            { value: "completed", label: "Selesai" },
            { value: "cancelled", label: "Dibatalkan" },
          ]}
          value={
            [
              { value: "scheduled", label: "Terjadwal" },
              { value: "ongoing", label: "Sedang Berlangsung" },
              { value: "completed", label: "Selesai" },
              { value: "cancelled", label: "Dibatalkan" },
            ].find((o) => o.value === selectedStatus) ?? {
              value: "scheduled",
              label: "Terjadwal",
            }
          }
          onValueChange={(opt) =>
            setValue(
              "status",
              (opt?.value as TeachingScheduleFormValues["status"]) ?? "scheduled",
              { shouldValidate: true }
            )
          }
          itemToStringLabel={(opt) => opt?.label ?? ""}
          itemToStringValue={(opt) => opt?.value ?? ""}
        >
          <ComboboxInput placeholder="Pilih status jadwal..." />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>Status tidak ditemukan.</ComboboxEmpty>
              {[
                { value: "scheduled", label: "Terjadwal" },
                { value: "ongoing", label: "Sedang Berlangsung" },
                { value: "completed", label: "Selesai" },
                { value: "cancelled", label: "Dibatalkan" },
              ].map((opt) => (
                <ComboboxItem key={opt.value} value={opt}>
                  {opt.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FormField>
    </>
  );
}

export default TeachingScheduleBaseFields;
