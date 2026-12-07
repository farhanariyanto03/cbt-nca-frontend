import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import { FormField } from "./FormField";
import { ScheduleModeSelector } from "./ScheduleModeSelector";
import { TeachingScheduleBaseFields, type ComboboxOption } from "./TeachingScheduleBaseFields";
import { SingleScheduleFields } from "./SingleScheduleFields";
import { RecurringScheduleFields } from "./RecurringScheduleFields";
import { BatchScheduleFields } from "./BatchScheduleFields";

import {
  teachingScheduleFormSchema,
  type TeachingScheduleFormValues,
} from "../../schemas/teaching-schedule.schema";
import type {
  TeachingSchedule,
  ClassType,
  CreateTeachingSchedulePayload,
  UpdateTeachingSchedulePayload,
} from "../../types/teaching-schedule.types";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { useModuls } from "@/features/master-data/modul/hooks/useModuls";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Program } from "@/features/master-data/programs/types/program.type";
import type { Modul } from "@/features/master-data/modul/types/modul.type";

export interface TeachingScheduleFormProps {
  initialData?: TeachingSchedule | null;
  onSubmit: (payload: any) => void;
  isPending: boolean;
  isEditMode?: boolean;
  backUrl?: string;
}

export function TeachingScheduleForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  backUrl = "/operasional/schedule",
}: TeachingScheduleFormProps) {
  const todayIso = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, []);

  // Fetch tentors
  const { data: profilesResponse, isLoading: isLoadingTentors } = useProfiles({ all: true });
  const tentors: Profile[] = useMemo(() => {
    if (!profilesResponse?.data || !Array.isArray(profilesResponse.data)) return [];
    return profilesResponse.data.filter(
      (p: Profile) => (p.user_type || "").toLowerCase() === "tentor"
    );
  }, [profilesResponse]);

  const tentorOptions: ComboboxOption[] = useMemo(() => {
    return tentors.map((t) => ({
      value: t.id,
      label: `${t.name}${t.phone ? ` (${t.phone})` : ""}`,
    }));
  }, [tentors]);

  // Fetch programs
  const { data: programsResponse, isLoading: isLoadingPrograms } = usePrograms({ all: true });
  const programs: Program[] = useMemo(() => {
    if (programsResponse?.data && Array.isArray(programsResponse.data)) {
      return programsResponse.data;
    }
    return [];
  }, [programsResponse]);

  const programOptions: ComboboxOption[] = useMemo(() => {
    return programs.map((p) => ({
      value: p.id,
      label: p.name,
    }));
  }, [programs]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TeachingScheduleFormValues>({
    resolver: zodResolver(teachingScheduleFormSchema),
    defaultValues: {
      schedule_mode: "single",
      tentor_id: initialData?.tentor_id || "",
      program_id: initialData?.program_id || "",
      modul_id: initialData?.modul_id || "",
      title: initialData?.title || "",
      class_type: initialData?.class_type || "offline",
      room_or_link: initialData?.room_or_link || "",
      status: initialData?.status || "scheduled",
      notes: initialData?.notes || "",
      teaching_date: initialData?.teaching_date || todayIso,
      start_time: initialData?.start_time?.substring(0, 5) || "08:30",
      end_time: initialData?.end_time?.substring(0, 5) || "10:00",
      start_date: todayIso,
      end_date: "",
      days: [],
      schedules: [
        {
          teaching_date: todayIso,
          start_time: "08:30",
          end_time: "10:00",
          room_or_link: "",
          class_type: "offline",
          title: "",
        },
      ],
      update_group: false,
    },
  });

  const scheduleMode = watch("schedule_mode");
  const selectedTentorId = watch("tentor_id");
  const selectedProgramId = watch("program_id");
  const selectedModulId = watch("modul_id");
  const selectedClassType = watch("class_type") as ClassType;
  const teachingDate = watch("teaching_date");
  const startTime = watch("start_time");
  const endTime = watch("end_time");
  const startDate = watch("start_date");
  const endDate = watch("end_date");
  const recurringDays = watch("days") || [];

  // Fetch moduls for selected program
  const { data: modulsResponse, isLoading: isLoadingModuls } = useModuls({
    all: true,
    program_id: selectedProgramId || undefined,
  });
  const moduls: Modul[] = useMemo(() => {
    if (modulsResponse?.data && Array.isArray(modulsResponse.data)) {
      return modulsResponse.data;
    }
    return [];
  }, [modulsResponse]);

  const modulOptions: ComboboxOption[] = useMemo(() => {
    return [
      {
        value: "",
        label: "-- Tanpa Modul (Umum) --",
      },
      ...moduls.map((m) => ({
        value: m.id,
        label: m.name,
      })),
    ];
  }, [moduls]);

  const selectedTentorOption = useMemo(() => {
    return tentorOptions.find((o) => o.value === selectedTentorId) || null;
  }, [tentorOptions, selectedTentorId]);

  const selectedProgramOption = useMemo(() => {
    return programOptions.find((o) => o.value === selectedProgramId) || null;
  }, [programOptions, selectedProgramId]);

  const selectedModulOption = useMemo(() => {
    if (!selectedModulId) return null;
    return modulOptions.find((o) => o.value === selectedModulId) || null;
  }, [modulOptions, selectedModulId]);

  // Duration text for single schedule
  const singleDurationText = useMemo(() => {
    if (!startTime || !endTime) return null;
    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) return null;
    const diff = endH * 60 + endM - (startH * 60 + startM);
    if (diff <= 0) return null;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    if (hours > 0 && mins > 0) return `${hours} jam ${mins} menit (${diff} menit)`;
    if (hours > 0) return `${hours} jam (${diff} menit)`;
    return `${mins} menit`;
  }, [startTime, endTime]);

  // Estimate count of recurring sessions (inclusive of startDate and endDate)
  const estimatedRecurringCount = useMemo(() => {
    if (!startDate || !endDate || recurringDays.length === 0) return 0;

    const parseYmdNoon = (str: string): Date | null => {
      const m = str.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return null;
      return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
    };

    const start = parseYmdNoon(startDate);
    const end = parseYmdNoon(endDate);
    if (!start || !end || start.getTime() > end.getTime()) return 0;

    const dayNameMap: Record<number, string> = {
      0: "sunday",
      1: "monday",
      2: "tuesday",
      3: "wednesday",
      4: "thursday",
      5: "friday",
      6: "saturday",
    };

    const indoToEngDay: Record<string, string> = {
      senin: "monday",
      selasa: "tuesday",
      rabu: "wednesday",
      kamis: "thursday",
      jumat: "friday",
      sabtu: "saturday",
      minggu: "sunday",
    };

    const targetDays = new Set(
      recurringDays.map((d) => {
        const lower = d.day.toLowerCase().trim();
        return indoToEngDay[lower] || lower;
      })
    );

    let count = 0;
    const curr = new Date(start.getTime());
    while (curr.getTime() <= end.getTime()) {
      const dayOfWeek = dayNameMap[curr.getDay()];
      if (targetDays.has(dayOfWeek)) {
        count++;
      }
      curr.setDate(curr.getDate() + 1);
    }
    return count;
  }, [startDate, endDate, recurringDays]);

  useEffect(() => {
    if (initialData) {
      reset({
        schedule_mode: "single",
        tentor_id: initialData.tentor_id || "",
        program_id: initialData.program_id || "",
        modul_id: initialData.modul_id || "",
        title: initialData.title || "",
        class_type: initialData.class_type || "offline",
        room_or_link: initialData.room_or_link || "",
        status: initialData.status || "scheduled",
        notes: initialData.notes || "",
        teaching_date: initialData.teaching_date || todayIso,
        start_time: initialData.start_time?.substring(0, 5) || "08:30",
        end_time: initialData.end_time?.substring(0, 5) || "10:00",
        update_group: false,
        days: [],
        schedules: [],
      });
    }
  }, [initialData, reset, todayIso]);

  const handleFormSubmit = (values: TeachingScheduleFormValues) => {
    if (isEditMode) {
      const payload: UpdateTeachingSchedulePayload = {
        tentor_id: values.tentor_id,
        program_id: values.program_id,
        modul_id: values.modul_id || null,
        title: values.title,
        teaching_date: values.teaching_date || undefined,
        start_time: values.start_time || undefined,
        end_time: values.end_time || undefined,
        class_type: values.class_type,
        room_or_link: values.room_or_link || null,
        status: values.status,
        notes: values.notes || null,
        update_group: values.update_group,
      };
      onSubmit(payload);
      return;
    }

    if (values.schedule_mode === "single") {
      const payload: CreateTeachingSchedulePayload = {
        tentor_id: values.tentor_id,
        program_id: values.program_id,
        modul_id: values.modul_id || null,
        title: values.title,
        class_type: values.class_type,
        room_or_link: values.room_or_link || null,
        status: values.status,
        notes: values.notes || null,
        teaching_date: values.teaching_date || undefined,
        start_time: values.start_time || undefined,
        end_time: values.end_time || undefined,
      };
      onSubmit(payload);
    } else if (values.schedule_mode === "recurring") {
      const payload: CreateTeachingSchedulePayload = {
        tentor_id: values.tentor_id,
        program_id: values.program_id,
        modul_id: values.modul_id || null,
        title: values.title,
        class_type: values.class_type,
        room_or_link: values.room_or_link || null,
        status: values.status,
        notes: values.notes || null,
        start_date: values.start_date || undefined,
        end_date: values.end_date || undefined,
        days: values.days,
      };
      onSubmit(payload);
    } else if (values.schedule_mode === "batch") {
      const payload: CreateTeachingSchedulePayload = {
        tentor_id: values.tentor_id,
        program_id: values.program_id,
        modul_id: values.modul_id || null,
        title: values.title,
        class_type: values.class_type,
        room_or_link: values.room_or_link || null,
        status: values.status,
        notes: values.notes || null,
        schedules: values.schedules,
      };
      onSubmit(payload);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="flex flex-col gap-5">
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 p-4 sm:p-6">
          {/* Mode Pembuatan Jadwal */}
          {!isEditMode && (
            <ScheduleModeSelector
              value={scheduleMode}
              onChange={(mode) => setValue("schedule_mode", mode, { shouldValidate: true })}
            />
          )}

          {/* Kolom Informasi Dasar */}
          <TeachingScheduleBaseFields
            register={register}
            setValue={setValue}
            selectedClassType={selectedClassType}
            selectedTentorOption={selectedTentorOption}
            selectedProgramOption={selectedProgramOption}
            selectedModulOption={selectedModulOption}
            selectedProgramId={selectedProgramId}
            tentorOptions={tentorOptions}
            programOptions={programOptions}
            modulOptions={modulOptions}
            isLoadingTentors={isLoadingTentors}
            isLoadingPrograms={isLoadingPrograms}
            isLoadingModuls={isLoadingModuls}
            modulsLength={moduls.length}
            isEditMode={isEditMode}
            initialData={initialData}
            errors={errors}
          />

          {/* 1. Jadwal Tunggal */}
          {(scheduleMode === "single" || isEditMode) && (
            <SingleScheduleFields
              register={register}
              setValue={setValue}
              teachingDate={teachingDate}
              durationText={singleDurationText}
              todayIso={todayIso}
              errors={errors}
            />
          )}

          {/* 2. Jadwal Berulang */}
          {scheduleMode === "recurring" && !isEditMode && (
            <RecurringScheduleFields
              setValue={setValue}
              startDate={startDate}
              endDate={endDate}
              recurringDays={recurringDays}
              estimatedRecurringCount={estimatedRecurringCount}
              todayIso={todayIso}
              defaultStartTime={startTime}
              defaultEndTime={endTime}
              selectedClassType={selectedClassType}
              errors={errors}
            />
          )}

          {/* 3. Beberapa Tanggal Sekaligus */}
          {scheduleMode === "batch" && !isEditMode && (
            <BatchScheduleFields
              control={control}
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
              todayIso={todayIso}
              selectedClassType={selectedClassType}
            />
          )}

          {/* Deskripsi / Catatan Tambahan */}
          <div className="md:col-span-2">
            <FormField label="Deskripsi / Catatan Tambahan" error={errors.notes?.message}>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Deskripsi singkat materi pembelajaran, instruksi persiapan, atau perlengkapan yang wajib dibawa siswa..."
                rows={3}
                className="w-full h-24 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>
          </div>

          {/* Tombol Aksi */}
          <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
            <Link
              to={backUrl}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
            >
              Batal
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditMode
                    ? "Simpan Perubahan"
                    : scheduleMode === "recurring"
                    ? `Buat Jadwal Berulang (${estimatedRecurringCount || ""} Sesi)`
                    : scheduleMode === "batch"
                    ? "Buat Jadwal Sekaligus"
                    : "Simpan Jadwal"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

export default TeachingScheduleForm;
