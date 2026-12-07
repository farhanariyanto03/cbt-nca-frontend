import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Save,
  X,
  Clock,
  KeyRound,
  Shuffle,
  Eye,
  FileEdit,
  Globe,
  BookOpen,
  Lock,
  Trophy,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DateTimePickerInput } from "@/components/ui/datetime-picker";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import { useModuls, useModul } from "@/features/master-data/modul/hooks/useModuls";
import {
  examFormSchema,
  type ExamFormValues,
} from "../../schemas/exam.schema";
import type { Exam } from "../../types/exam.type";

type ModulOption = {
  value: string;
  label: string;
  programName?: string;
};

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </Label>
      {children}
      {error && (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
          <X className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

// Helper to format ISO datetime string to YYYY-MM-DD HH:mm:ss for display and input in local time
function formatToStandardDatetime(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    const cleanStr = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
    const d = new Date(cleanStr);
    if (isNaN(d.getTime())) {
      return dateStr;
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch {
    return dateStr || "";
  }
}

export interface ExamFormProps {
  initialData?: Exam | null;
  onSubmit: (values: ExamFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
  prefilledModulId?: string;
  isModulReadOnly?: boolean;
  cancelUrl?: string;
}

export function ExamForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  prefilledModulId,
  isModulReadOnly = false,
  cancelUrl,
}: ExamFormProps) {
  // Fetch moduls for selection
  const { data: modulsResponse, isLoading: isLoadingModuls } = useModuls({ all: true });
  const modulsList = modulsResponse?.data || [];

  const modulOptions: ModulOption[] = useMemo(() => {
    return modulsList.map((m) => ({
      value: m.id,
      label: m.name,
      programName: m.program?.name,
    }));
  }, [modulsList]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExamFormValues>({
    resolver: zodResolver(examFormSchema),
    defaultValues: {
      modul_id: prefilledModulId || "",
      title: "",
      duration: 1,
      start_time: "",
      finish_time: "",
      description: "",
      token_exam: false,
      random_question: false,
      random_option: false,
      show_result: false,
      show_discussion: false,
      show_leaderboard: false,
      status: "draft",
    },
  });

  const selectedModulId = watch("modul_id");
  const startTime = watch("start_time");
  const finishTime = watch("finish_time");
  const currentStatus = watch("status");

  const isTokenExam = watch("token_exam");
  const isRandomQuestion = watch("random_question");
  const isRandomOption = watch("random_option");
  const isShowResult = watch("show_result");
  const isShowDiscussion = watch("show_discussion");
  const isShowLeaderboard = watch("show_leaderboard");

  const effectiveModulId = prefilledModulId || initialData?.modul_id || selectedModulId;
  const { data: singleModulRes } = useModul(effectiveModulId || undefined);
  const singleModul = singleModulRes?.data;

  const selectedModulItem = useMemo(() => {
    if (!selectedModulId) return null;
    return (
      modulOptions.find((i) => String(i.value) === String(selectedModulId)) || null
    );
  }, [selectedModulId, modulOptions]);

  // Calculate estimated duration in minutes
  const calculatedDuration = useMemo(() => {
    if (!startTime || !finishTime) return null;
    const start = new Date(startTime.replace(" ", "T")).getTime();
    const finish = new Date(finishTime.replace(" ", "T")).getTime();
    if (isNaN(start) || isNaN(finish) || finish <= start) return null;
    const diffMs = finish - start;
    const diffMins = Math.round(diffMs / 60000);
    return diffMins;
  }, [startTime, finishTime]);

  // Auto-select modul when prefilledModulId is provided (from drill-down navigation)
  useEffect(() => {
    if (prefilledModulId) {
      setValue("modul_id", prefilledModulId, { shouldValidate: true });
    }
  }, [prefilledModulId, setValue]);

  useEffect(() => {
    if (initialData) {
      const hasToken =
        initialData.token_exam === true ||
        (typeof initialData.token_exam === "string" && initialData.token_exam.length > 0);

      reset({
        modul_id: initialData.modul_id || prefilledModulId || "",
        title: initialData.title || "",
        duration: initialData.duration ?? 60,
        start_time: formatToStandardDatetime(initialData.start_time),
        finish_time: formatToStandardDatetime(initialData.finish_time),
        description: initialData.description || "",
        token_exam: Boolean(hasToken),
        random_question: Boolean(initialData.random_question),
        random_option: Boolean(initialData.random_option),
        show_result: Boolean(initialData.show_result),
        show_discussion: Boolean(initialData.show_discussion),
        show_leaderboard: Boolean(initialData.show_leaderboard),
        status: (initialData.status as "draft" | "published") || "draft",
      });
    }
  }, [initialData, prefilledModulId, reset]);

  const isLockedModul = isModulReadOnly || Boolean(prefilledModulId);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      {/* SECTION 1: Informasi Utama Ujian */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Informasi Ujian & Modul
          </h2>
          <p className="text-xs text-slate-400">
            Tentukan modul pembelajaran, judul, dan rentang waktu pelaksanaan ujian
          </p>
        </div>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          {/* Modul Combobox / Read-only Card */}
          <div className="md:col-span-2">
            <FormField label="Modul Pembelajaran" required error={errors.modul_id?.message}>
              {isLockedModul ? (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-3.5 shadow-2xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-xs shrink-0 border border-blue-200 dark:border-blue-800/60">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {singleModul?.name || selectedModulItem?.label || initialData?.modul?.name || "Modul Pembelajaran"}
                      </span>
                      {(singleModul?.program?.name || selectedModulItem?.programName || initialData?.program?.name || initialData?.modul?.program?.name) && (
                        <span className="text-[11px] text-slate-400 truncate">
                          Program: {singleModul?.program?.name || selectedModulItem?.programName || initialData?.program?.name || initialData?.modul?.program?.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-700/60 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700 shrink-0">
                    <Lock className="h-3 w-3 text-slate-400" />
                    Read-only
                  </span>
                </div>
              ) : (
                <Combobox<ModulOption>
                  items={modulOptions}
                  value={selectedModulItem}
                  onValueChange={(item) => {
                    setValue("modul_id", item ? String(item.value) : "", { shouldValidate: true });
                  }}
                  itemToStringLabel={(item) => item?.label ?? ""}
                  itemToStringValue={(item) => String(item?.value ?? "")}
                >
                  <ComboboxInput
                    placeholder={isLoadingModuls ? "Memuat data modul..." : "Cari & pilih modul..."}
                    showClear
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      <ComboboxEmpty>Modul tidak ditemukan</ComboboxEmpty>
                      {modulOptions.map((item) => (
                        <ComboboxItem key={item.value} value={item}>
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {item.label}
                            </span>
                            {item.programName && (
                              <span className="text-[11px] text-slate-400">
                                Program: {item.programName}
                              </span>
                            )}
                          </div>
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              )}
            </FormField>
          </div>

          {/* Judul Ujian */}
          <div className="md:col-span-2">
            <FormField label="Judul Ujian" required error={errors.title?.message}>
              <Input
                id="title"
                {...register("title")}
                placeholder="Contoh: Ujian Akhir Semester Modul 1: Kalkulus & Limit Fungsi"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.title ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
            </FormField>
          </div>

          {/* Waktu Mulai dengan DateTimePickerInput (Calendar Popover) */}
          <FormField label="Waktu Mulai Ujian" required error={errors.start_time?.message}>
            <DateTimePickerInput
              id="start_time"
              value={watch("start_time")}
              onChange={(val) => setValue("start_time", val, { shouldValidate: true })}
              error={Boolean(errors.start_time)}
              placeholder="YYYY-MM-DD HH:mm:ss"
            />
          </FormField>

          {/* Waktu Selesai dengan DateTimePickerInput (Calendar Popover) */}
          <FormField label="Waktu Selesai Ujian" required error={errors.finish_time?.message}>
            <DateTimePickerInput
              id="finish_time"
              value={watch("finish_time")}
              onChange={(val) => setValue("finish_time", val, { shouldValidate: true })}
              error={Boolean(errors.finish_time)}
              placeholder="YYYY-MM-DD HH:mm:ss"
            />
          </FormField>

          {/* Durasi Pengerjaan Ujian */}
          <div className="md:col-span-2">
            <FormField
              label="Durasi Pengerjaan (Menit)"
              required
              error={errors.duration?.message}
            >
              <div className="flex flex-col gap-2">
                <div className="relative flex items-center">
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    max={1440}
                    {...register("duration", { valueAsNumber: true })}
                    placeholder="Contoh: 90"
                    className={`h-10 pr-16 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                      errors.duration
                        ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100"
                        : ""
                    }`}
                  />
                  <div className="pointer-events-none absolute right-3 flex items-center gap-1 text-xs font-medium text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Menit</span>
                  </div>
                </div>

                {/* Quick preset buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] text-slate-400 mr-0.5">Pilihan cepat:</span>
                  {[30, 45, 60, 90, 120].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setValue("duration", mins, { shouldValidate: true })}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 transition cursor-pointer"
                    >
                      {mins} menit
                    </button>
                  ))}
                  {calculatedDuration !== null && calculatedDuration > 0 && (
                    <button
                      key="sync-calculated"
                      type="button"
                      onClick={() =>
                        setValue("duration", calculatedDuration, { shouldValidate: true })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                    >
                      <Clock className="h-3 w-3" />
                      Sesuai rentang jadwal ({calculatedDuration} menit)
                    </button>
                  )}
                </div>
              </div>
            </FormField>
          </div>

          {/* Rentang Jadwal Pelaksanaan Banner */}
          {calculatedDuration !== null && calculatedDuration > 0 && (
            <div className="md:col-span-2 flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-600 dark:text-slate-300">
              <Clock className="h-4 w-4 shrink-0 text-slate-400" />
              <span>
                Rentang Jadwal Ujian: <strong className="font-semibold text-slate-800 dark:text-slate-100">{calculatedDuration} Menit</strong> ({Math.floor(calculatedDuration / 60)} jam {calculatedDuration % 60} menit)
              </span>
            </div>
          )}

          {/* Deskripsi / Petunjuk */}
          <div className="md:col-span-2">
            <FormField label="Deskripsi / Petunjuk Ujian" error={errors.description?.message}>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Contoh: Kerjakan setiap soal dengan teliti dan jujur. Dilarang membuka tab browser lain selama ujian berlangsung."
                rows={3}
                className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: Pengaturan & Fitur Ujian (Shadcn Checkbox) */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Pengaturan & Fitur Ujian
          </h2>
          <p className="text-xs text-slate-400">
            Konfigurasi keamanan token, pengacakan soal/opsi, dan privasi nilai hasil ujian
          </p>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Checkbox: Token Exam */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="token_exam"
                checked={isTokenExam}
                onCheckedChange={(checked) =>
                  setValue("token_exam", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                  <span>Token Ujian</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Aktifkan token khusus yang harus dimasukkan peserta sebelum memulai ujian
                </span>
              </div>
            </label>

            {/* Checkbox: Random Question */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="random_question"
                checked={isRandomQuestion}
                onCheckedChange={(checked) =>
                  setValue("random_question", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <Shuffle className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Acak Soal</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Urutan butir pertanyaan akan diacak untuk setiap peserta ujian
                </span>
              </div>
            </label>

            {/* Checkbox: Random Option */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="random_option"
                checked={isRandomOption}
                onCheckedChange={(checked) =>
                  setValue("random_option", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <Shuffle className="h-3.5 w-3.5 text-purple-500" />
                  <span>Acak Pilihan Jawaban</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Urutan opsi pilihan ganda (A, B, C, D, E) akan diacak secara dinamis
                </span>
              </div>
            </label>

            {/* Checkbox: Show Result */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="show_result"
                checked={isShowResult}
                onCheckedChange={(checked) =>
                  setValue("show_result", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <Eye className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Tampilkan Hasil Nilai</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Peserta dapat langsung melihat nilai dan skor setelah menyelesaikan ujian
                </span>
              </div>
            </label>

            {/* Checkbox: Show Discussion */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="show_discussion"
                checked={isShowDiscussion}
                onCheckedChange={(checked) =>
                  setValue("show_discussion", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <BookOpen className="h-3.5 w-3.5 text-sky-500" />
                  <span>Tampilkan Pembahasan</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Peserta dapat melihat kunci jawaban dan pembahasan soal setelah menyelesaikan ujian
                </span>
              </div>
            </label>

            {/* Checkbox: Show Leaderboard */}
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 cursor-pointer transition">
              <Checkbox
                id="show_leaderboard"
                checked={isShowLeaderboard}
                onCheckedChange={(checked) =>
                  setValue("show_leaderboard", Boolean(checked), { shouldValidate: true })
                }
                className="mt-0.5"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200 text-xs">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span>Tampilkan Papan Peringkat</span>
                </div>
                <span className="text-[11.5px] text-slate-400 leading-normal">
                  Peserta dapat melihat papan peringkat nilai dan posisi ujian setelah menyelesaikan ujian
                </span>
              </div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 3: Status Publikasi */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Status Publikasi Ujian
          </h2>
          <p className="text-xs text-slate-400">
            Tentukan ketersediaan ujian untuk peserta
          </p>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Draft */}
            <button
              type="button"
              onClick={() => setValue("status", "draft", { shouldValidate: true })}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                currentStatus === "draft"
                  ? "border-2 border-amber-500 bg-amber-50/50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
              }`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400 mt-0.5">
                <FileEdit className="h-4 w-4" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Draft
                </span>
                <span className="text-[11px] text-slate-400 leading-tight">
                  Ujian disimpan sebagai draf dan belum dapat diakses oleh peserta
                </span>
              </div>
            </button>

            {/* Published */}
            <button
              type="button"
              onClick={() => setValue("status", "published", { shouldValidate: true })}
              className={`flex items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                currentStatus === "published"
                  ? "border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
              }`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 mt-0.5">
                <Globe className="h-4 w-4" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Published
                </span>
                <span className="text-[11px] text-slate-400 leading-tight">
                  Ujian dipublikasikan dan siap dikerjakan oleh peserta sesuai jadwal
                </span>
              </div>
            </button>
          </div>
          {errors.status?.message && (
            <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500 mt-2">
              <X className="h-3 w-3 shrink-0" />
              {errors.status.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end items-center gap-3">
        <Link
          to={cancelUrl || "/operasional/exam"}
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
              {isEditMode ? "Simpan Perubahan" : "Simpan Ujian"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
