import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Save,
  X,
  Calculator,
  User,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  GitBranch,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MonthPicker } from "@/components/ui/month-picker";
import { DatePickerInput } from "@/components/ui/date-picker";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxCollection,
} from "@/components/ui/combobox";
import {
  invoiceSchema,
  type InvoiceFormValues,
} from "../../schemas/invoice.schema";
import type { Invoice, InvoiceStatus } from "../../types/invoice.types";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { Program } from "@/features/master-data/programs/types/program.type";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";

type ComboboxOption = {
  value: string;
  label: string;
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



function computeSyncedDueDate(
  billingPeriod: string,
  periodMonths: number,
  fallbackDueDate: string
): string {
  if (periodMonths <= 1) return fallbackDueDate;
  const parts = billingPeriod.split("-");
  if (parts.length !== 2) return fallbackDueDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return fallbackDueDate;
  // Last day of the final month in the package (month is 1-based, Date day 0 = last day of previous month)
  const endDate = new Date(year, month - 1 + periodMonths, 0);
  const y = endDate.getFullYear();
  const m = String(endDate.getMonth() + 1).padStart(2, "0");
  const d = String(endDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatCoverageRange(billingPeriod: string, periodMonths: number): string | null {
  const parts = billingPeriod.split("-");
  if (parts.length !== 2) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return null;
  const fmt = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" });
  const start = new Date(year, month - 1, 1);
  if (periodMonths <= 1) return fmt.format(start);
  const end = new Date(year, month - 1 + periodMonths - 1, 1);
  return `${fmt.format(start)} – ${fmt.format(end)} (${periodMonths} bulan)`;
}

export interface InvoiceFormProps {
  initialData?: Invoice | null;
  onSubmit: (values: InvoiceFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
  backUrl?: string;
}

export function InvoiceForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  backUrl = "/administrasi/invoices",
}: InvoiceFormProps) {
  const { data: profilesResponse, isLoading: isLoadingProfiles } = useProfiles({
    all: true,
    user_type: "student",
  });
  const { data: programsResponse } = usePrograms({ all: true });

  const profiles: Profile[] = Array.isArray(profilesResponse?.data) ? profilesResponse.data : [];
  const globalPrograms: Program[] = Array.isArray(programsResponse?.data) ? programsResponse.data : [];

  // Filter khusus siswa (student)
  const students: Profile[] = useMemo(() => {
    return profiles.filter((p: Profile) => (p.user_type || "").toLowerCase() === "student");
  }, [profiles]);

  const studentOptions: ComboboxOption[] = useMemo(() => {
    return students.map((p: Profile) => ({
      value: p.id,
      label: p.name,
    }));
  }, [students]);

  const globalProgramOptions: ComboboxOption[] = useMemo(() => {
    return globalPrograms.map((prog: Program) => ({
      value: prog.id,
      label: formatProgramLabel(prog),
    }));
  }, [globalPrograms]);

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const nextWeekStr = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      profile_id: initialData?.profile_id || "",
      program_id: initialData?.program_id || "",
      title: initialData?.title || "",
      billing_period: initialData?.billing_period || currentMonthStr,
      period_months: initialData?.period_months || 1,
      installment_count: initialData?.installment_count ?? null,
      amount: initialData?.amount || 0,
      discount: initialData?.discount || 0,
      due_date: initialData?.due_date || nextWeekStr,
      status: initialData?.status || "unpaid",
      notes: initialData?.notes || "",
    },
  });

  const selectedProfileId = watch("profile_id");
  const selectedProgramId = watch("program_id");
  const billingPeriod = watch("billing_period") || currentMonthStr;
  const periodMonths = watch("period_months") || 1;
  const installmentCount = watch("installment_count") ?? null;
  const amount = watch("amount") || 0;
  const coverageRangeLabel = useMemo(
    () => formatCoverageRange(billingPeriod, periodMonths),
    [billingPeriod, periodMonths]
  );
  const discount = watch("discount") || 0;
  const currentStatus = watch("status") || "unpaid";
  const finalTotal = Math.max(0, Number(amount) - Number(discount));

  // State untuk toggle manual catalog jika dibutuhkan
  const [showManualCatalog, setShowManualCatalog] = useState(false);
  // State untuk mode gabungkan semua program siswa
  const [isCombinedMode, setIsCombinedMode] = useState(false);

  // Ambil objek siswa yang sedang dipilih
  const selectedStudent = useMemo(() => {
    return students.find((item: Profile) => item.id === selectedProfileId) ?? null;
  }, [students, selectedProfileId]);

  // Program yang benar-benar diikuti oleh siswa tersebut
  const enrolledPrograms: Program[] = useMemo(() => {
    return selectedStudent?.programs ?? [];
  }, [selectedStudent]);

  // Total harga gabungan semua program siswa
  const totalEnrolledPrice = useMemo(() => {
    return enrolledPrograms.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  }, [enrolledPrograms]);

  const selectedStudentOption = useMemo(() => {
    return studentOptions.find((item) => item.value === selectedProfileId) ?? null;
  }, [studentOptions, selectedProfileId]);

  const selectedGlobalProgramOption = useMemo(() => {
    return globalProgramOptions.find((item) => item.value === selectedProgramId) ?? null;
  }, [globalProgramOptions, selectedProgramId]);

  // Handler gabungkan semua program sekaligus
  const handleCombineAllPrograms = () => {
    setIsCombinedMode(true);
    setValue("program_id", null, { shouldValidate: true });
    setValue("amount", totalEnrolledPrice * periodMonths, { shouldValidate: true });
    const progNames = enrolledPrograms.map((p) => p.name).join(" + ");
    setValue("title", `Tagihan Masuk / SPP - ${progNames}`, { shouldValidate: true });
  };

  // Handler saat program satuan dipilih dari program yang diikuti siswa
  const handleProgramPick = (progId: string, progName: string, progPrice: number) => {
    setIsCombinedMode(false);
    setValue("program_id", progId, { shouldValidate: true });
    setValue("amount", (progPrice ?? 0) * periodMonths, { shouldValidate: true });
    const curTitle = watch("title");
    if (!curTitle || curTitle.startsWith("Tagihan SPP") || curTitle.startsWith("Tagihan Masuk")) {
      setValue("title", `Tagihan SPP - ${progName}`, { shouldValidate: true });
    }
  };

  const handlePeriodMonthsChange = (months: number) => {
    setValue("period_months", months, { shouldValidate: true });
    setValue("due_date", computeSyncedDueDate(billingPeriod, months, nextWeekStr), {
      shouldValidate: true,
    });
    if (isCombinedMode && totalEnrolledPrice > 0) {
      setValue("amount", totalEnrolledPrice * months, { shouldValidate: true });
    } else if (selectedProgramId) {
      const prog =
        enrolledPrograms.find((p) => p.id === selectedProgramId) ??
        globalPrograms.find((p: Program) => p.id === selectedProgramId);
      if (prog && prog.price > 0) {
        setValue("amount", Number(prog.price) * months, { shouldValidate: true });
      }
    }
  };

  // Handler saat siswa dipilih
  const handleStudentSelect = (studentId: string) => {
    setValue("profile_id", studentId, { shouldValidate: true });

    if (!studentId) {
      setValue("program_id", null, { shouldValidate: true });
      setShowManualCatalog(false);
      setIsCombinedMode(false);
      return;
    }

    const studentObj = students.find((s: Profile) => s.id === studentId);
    const programsList = studentObj?.programs ?? [];

    if (programsList.length === 1) {
      setIsCombinedMode(false);
      const prog = programsList[0];
      setValue("program_id", prog.id, { shouldValidate: true });
      setValue("amount", (Number(prog.price) || 0) * periodMonths, { shouldValidate: true });
      const curTitle = watch("title");
      if (!curTitle || curTitle.startsWith("Tagihan SPP") || curTitle.startsWith("Tagihan Masuk")) {
        setValue("title", `Tagihan SPP - ${prog.name}`, { shouldValidate: true });
      }
    } else if (programsList.length > 1) {
      // Default untuk siswa multi-program: Langsung gabungkan seluruh program (sangat cocok untuk siswa baru)
      setIsCombinedMode(true);
      setValue("program_id", null, { shouldValidate: true });
      const totalCombined = programsList.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
      setValue("amount", totalCombined * periodMonths, { shouldValidate: true });
      const progNames = programsList.map((p) => p.name).join(" + ");
      setValue("title", `Tagihan Masuk / SPP - ${progNames}`, { shouldValidate: true });
    } else {
      // Belum ada program yang diikuti
      setIsCombinedMode(false);
      setValue("program_id", null, { shouldValidate: true });
    }
  };

  useEffect(() => {
    if (initialData) {
      reset({
        profile_id: initialData.profile_id || "",
        program_id: initialData.program_id || "",
        title: initialData.title || "",
        billing_period: initialData.billing_period || currentMonthStr,
        period_months: initialData.period_months || 1,
        installment_count: initialData.installment_count ?? null,
        amount: initialData.amount || 0,
        discount: initialData.discount || 0,
        due_date: initialData.due_date || nextWeekStr,
        status: initialData.status || "unpaid",
        notes: initialData.notes || "",
      });
    }
  }, [initialData, nextWeekStr, currentMonthStr, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          {/* Siswa (Combobox dengan Search Filter aktif) */}
          <FormField label="Pilih Siswa" required error={errors.profile_id?.message}>
            {isEditMode ? (
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 text-xs text-slate-700 dark:text-slate-300">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-semibold">
                  {initialData?.profile?.name || initialData?.student?.name || selectedStudentOption?.label || "Siswa Terpilih"}
                </span>
                <span className="ml-auto text-[11px] text-slate-400">(Terkunci saat edit)</span>
              </div>
            ) : (
              <Combobox<ComboboxOption>
                items={studentOptions}
                value={selectedStudentOption}
                onValueChange={(item) => {
                  handleStudentSelect(item ? item.value : "");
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
                  placeholder={isLoadingProfiles ? "Memuat daftar siswa..." : "Cari nama atau email siswa..."}
                  showClear
                />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxEmpty>Siswa tidak ditemukan</ComboboxEmpty>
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
            )}
          </FormField>

          {/* Program Belajar: Langsung Muncul Dari Program Yang Diikuti Siswa */}
          <FormField label="Program Belajar Siswa" error={errors.program_id?.message}>
            {isEditMode ? (
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 text-xs text-slate-700 dark:text-slate-300">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                <span className="font-semibold">
                  {initialData?.program?.name || selectedGlobalProgramOption?.label || "Tidak terikat program"}
                </span>
                <span className="ml-auto text-[11px] text-slate-400">(Terkunci saat edit)</span>
              </div>
            ) : !selectedProfileId ? (
              <div className="flex h-10 items-center gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 px-3 text-xs text-slate-400">
                <GraduationCap className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                <span>Pilih siswa di sebelah kiri untuk melihat program belajarnya</span>
              </div>
            ) : showManualCatalog ? (
              <div className="flex flex-col gap-1.5">
                <Combobox<ComboboxOption>
                  items={globalProgramOptions}
                  value={selectedGlobalProgramOption}
                  onValueChange={(item) => {
                    if (item) {
                      const prog = globalPrograms.find((g) => g.id === item.value);
                      handleProgramPick(item.value, item.label, prog?.price ?? 0);
                    } else {
                      setValue("program_id", null, { shouldValidate: true });
                    }
                  }}
                  itemToStringLabel={(item) => item?.label ?? ""}
                  itemToStringValue={(item) => String(item?.value ?? "")}
                  filter={(item, query) => item.label.toLowerCase().includes(query.toLowerCase().trim())}
                >
                  <ComboboxInput placeholder="Cari program dari katalog umum..." showClear />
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
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowManualCatalog(false)}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Kembali ke program siswa
                  </button>
                </div>
              </div>
            ) : enrolledPrograms.length === 1 ? (
              <div className="flex items-center justify-between rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-2.5 transition-all">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-bold text-blue-950 dark:text-blue-100">
                        {enrolledPrograms[0].name}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.2 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                        Otomatis Terpilih
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Biaya: <strong className="text-slate-700 dark:text-slate-200">{formatRupiah(enrolledPrograms[0].price)}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setShowManualCatalog(true)}
                    title="Pilih program lain dari katalog"
                    className="text-[11px] text-slate-400 hover:text-slate-600 underline cursor-pointer ml-1"
                  >
                    Ganti
                  </button>
                </div>
              </div>
            ) : enrolledPrograms.length > 1 ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Siswa terdaftar di {enrolledPrograms.length} program:
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowManualCatalog(true)}
                    className="text-[10.5px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Katalog lain
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {/* Option 1: GABUNG SEMUA PROGRAM */}
                  <button
                    type="button"
                    onClick={handleCombineAllPrograms}
                    className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isCombinedMode
                        ? "border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 text-blue-950 dark:text-blue-50 ring-1 ring-blue-500 shadow-xs"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                          isCombinedMode
                            ? "bg-blue-600 text-white"
                            : "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300"
                        }`}
                      >
                        <GitBranch className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-[12.5px] font-bold leading-tight">
                            Gabungkan Semua ({enrolledPrograms.length} Program)
                          </p>
                          <span className="inline-flex items-center rounded-md bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.2 text-[9.5px] font-semibold text-blue-700 dark:text-blue-300">
                            Rekomendasi Siswa Baru
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Total Gabungan: <strong className="text-slate-800 dark:text-slate-100">{formatRupiah(totalEnrolledPrice)}</strong>
                        </p>
                      </div>
                    </div>
                    {isCombinedMode ? (
                      <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold text-[11px]">
                        <span>Dipilih</span>
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                    ) : (
                      <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                        Pilih Gabungan
                      </span>
                    )}
                  </button>

                  {/* Divider / Keterangan Tagih Satuan */}
                  <div className="relative my-0.5">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-slate-100 dark:border-slate-800" />
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-slate-400">
                      <span className="bg-white dark:bg-slate-900 px-2 font-semibold">
                        Atau tagih satuan per program:
                      </span>
                    </div>
                  </div>

                  {/* Option 2, 3: INDIVIDUAL PROGRAMS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {enrolledPrograms.map((prog: Program) => {
                      const isSelected = !isCombinedMode && selectedProgramId === prog.id;
                      return (
                        <button
                          type="button"
                          key={prog.id}
                          onClick={() => handleProgramPick(prog.id, prog.name, prog.price)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-50 ring-1 ring-blue-500"
                              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 ${
                                isSelected
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                              }`}
                            >
                              <GraduationCap className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11.5px] font-bold leading-tight truncate">{prog.name}</p>
                              <p className="text-[10.5px] text-slate-400">
                                {formatRupiah(prog.price)}
                              </p>
                            </div>
                          </div>
                          {isSelected ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          ) : (
                            <span className="text-[10px] text-slate-400 shrink-0">Pilih</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 p-2 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 text-amber-800 dark:text-amber-200 text-[11.5px]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>Siswa ini belum terdaftar di program manapun.</span>
                </div>
                <Combobox<ComboboxOption>
                  items={globalProgramOptions}
                  value={selectedGlobalProgramOption}
                  onValueChange={(item) => {
                    if (item) {
                      const prog = globalPrograms.find((g: Program) => g.id === item.value);
                      handleProgramPick(item.value, item.label, prog?.price ?? 0);
                    } else {
                      setValue("program_id", null, { shouldValidate: true });
                    }
                  }}
                  itemToStringLabel={(item) => item?.label ?? ""}
                  itemToStringValue={(item) => String(item?.value ?? "")}
                  filter={(item, query) => item.label.toLowerCase().includes(query.toLowerCase().trim())}
                >
                  <ComboboxInput placeholder="Pilih program dari katalog bimbel (opsional)..." showClear />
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
              </div>
            )}
          </FormField>

          {/* Judul Tagihan */}
          <div className="md:col-span-2">
            <FormField label="Nama Tagihan" required error={errors.title?.message}>
              <Input
                id="title"
                {...register("title")}
                placeholder="Contoh: Tagihan SPP Oktober 2026 / Biaya Pendaftaran & Buku Modul..."
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.title ? "border-red-500" : ""
                }`}
              />
            </FormField>
          </div>

          {/* Periode Tagihan */}
          <FormField label="Periode Bulan Tagihan" required error={errors.billing_period?.message}>
            <MonthPicker
              id="billing_period"
              value={watch("billing_period") || ""}
              onChange={(val) => {
                setValue("billing_period", val, { shouldValidate: true });
                if (periodMonths > 1) {
                  setValue("due_date", computeSyncedDueDate(val, periodMonths, nextWeekStr), {
                    shouldValidate: true,
                  });
                }
              }}
              placeholder="Pilih Periode Bulan Tagihan"
              error={Boolean(errors.billing_period)}
            />
          </FormField>

          {/* Tanggal Jatuh Tempo */}
          <FormField label="Tanggal Jatuh Tempo" required error={errors.due_date?.message}>
            <DatePickerInput
              id="due_date"
              value={watch("due_date")}
              onChange={(val) => setValue("due_date", val, { shouldValidate: true })}
              error={Boolean(errors.due_date)}
              placeholder="YYYY-MM-DD"
            />
          </FormField>

          {/* Durasi Paket (Bulan) */}
          <div className="md:col-span-2">
            <FormField label="Durasi Paket Tagihan (Bulan)" error={errors.period_months?.message}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[1, 3, 6, 12].map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => handlePeriodMonthsChange(months)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      periodMonths === months
                        ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    {months === 1 ? "1 Bulan (Reguler)" : `${months} Bulan`}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {coverageRangeLabel && periodMonths > 1 ? (
                  <>
                    Cakupan paket:{" "}
                    <strong className="text-blue-600 dark:text-blue-400">{coverageRangeLabel}</strong>{" "}
                    — jatuh tempo otomatis ke akhir masa paket dan siswa dilewati saat generate bulanan.
                  </>
                ) : (
                  "Siswa dengan paket lebih dari 1 bulan otomatis dilewati saat generate bulanan selama masa paket aktif."
                )}
              </p>
            </FormField>
          </div>

          {/* Batas Maksimal Cicilan (Opsional) */}
          <div className="md:col-span-2">
            <FormField label="Batas Maksimal Cicilan (Opsional)" error={errors.installment_count?.message}>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { value: null, label: "Bebas / Tidak Dibatasi" },
                  { value: 2, label: "2x Cicilan" },
                  { value: 3, label: "3x Cicilan" },
                  { value: 6, label: "6x Cicilan" },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      setValue("installment_count", opt.value, { shouldValidate: true })
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      installmentCount === opt.value
                        ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-[11px] text-slate-400">Custom:</span>
                  <Input
                    type="number"
                    min={1}
                    max={24}
                    placeholder="cth: 4"
                    value={installmentCount ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setValue(
                        "installment_count",
                        raw === "" ? null : Math.min(24, Math.max(1, Number(raw))),
                        { shouldValidate: true }
                      );
                    }}
                    className="h-9 w-20 text-xs rounded-xl border-slate-200 dark:border-slate-800"
                  />
                  <span className="text-[11px] text-slate-400">kali</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Kosongkan jika bebas, atau tentukan maksimal berapa kali tagihan ini boleh dicicil (cicilan terakhir wajib melunasi sisa tagihan).
              </p>
            </FormField>
          </div>

          {/* Nominal Tagihan */}
          <FormField label="Nominal Tagihan (Rp)" required error={errors.amount?.message}>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                Rp
              </span>
              <Input
                id="amount"
                type="text"
                value={amount ? formatRupiahInput(amount) : ""}
                onChange={(e) => {
                  const num = parseRupiah(e.target.value);
                  setValue("amount", num, { shouldValidate: true });
                }}
                placeholder="0"
                className={`h-10 pl-10 text-slate-900 dark:text-slate-100 font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.amount ? "border-red-500" : ""
                }`}
              />
            </div>
            {/* Quick helper untuk siswa baru / pertengahan bulan */}
            {(enrolledPrograms.length > 0 || totalEnrolledPrice > 0) && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10.5px] text-slate-400">Bantuan hitung:</span>
                <button
                  type="button"
                  onClick={() => {
                    const basePrice = isCombinedMode
                      ? totalEnrolledPrice
                      : (enrolledPrograms.find((p) => p.id === selectedProgramId)?.price || amount || 0);
                    setValue("amount", Math.round(basePrice * 0.5), { shouldValidate: true });
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  Prorata 50% (Masuk Pertengahan Bulan)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const basePrice = isCombinedMode
                      ? totalEnrolledPrice
                      : (enrolledPrograms.find((p) => p.id === selectedProgramId)?.price || totalEnrolledPrice || 0);
                    setValue("amount", basePrice, { shouldValidate: true });
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  100% Penuh
                </button>
              </div>
            )}
          </FormField>

          {/* Potongan / Diskon */}
          <FormField label="Potongan / Diskon (Rp)" error={errors.discount?.message}>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                Rp
              </span>
              <Input
                id="discount"
                type="text"
                value={discount ? formatRupiahInput(discount) : ""}
                onChange={(e) => {
                  const num = parseRupiah(e.target.value);
                  setValue("discount", num, { shouldValidate: true });
                }}
                placeholder="0"
                className={`h-10 pl-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.discount ? "border-red-500" : ""
                }`}
              />
            </div>
          </FormField>

          {/* Total Ringkasan Banner */}
          <div className="md:col-span-2 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-blue-950 dark:text-blue-200">
                  Total Tagihan Yang Harus Dibayar Siswa
                </span>
                <p className="text-[11.5px] text-blue-600 dark:text-blue-400">
                  Subtotal: {formatRupiah(Number(amount))} - Diskon: {formatRupiah(Number(discount))}
                </p>
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-300">
              {formatRupiah(finalTotal)}
            </div>
          </div>

          {/* Status Tagihan (khusus Edit Mode) */}
          {isEditMode && (
            <div className="md:col-span-2">
              <FormField label="Status Tagihan" error={errors.status?.message}>
                <div className="flex flex-wrap gap-2 items-center">
                  {(
                    [
                      { value: "unpaid", label: "Belum Bayar", color: "#ef4444" },
                      { value: "pending", label: "Menunggu Verifikasi", color: "#f59e0b" },
                      { value: "paid", label: "Lunas", color: "#10b981" },
                      { value: "overdue", label: "Jatuh Tempo", color: "#e11d48" },
                      { value: "cancelled", label: "Dibatalkan", color: "#64748b" },
                    ] as const
                  ).map((s) => {
                    const isSelected = currentStatus === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() =>
                          setValue("status", s.value as InvoiceStatus, {
                            shouldValidate: true,
                          })
                        }
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "border-2 text-slate-800 dark:text-slate-100"
                            : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                        }`}
                        style={isSelected ? { borderColor: s.color } : {}}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: isSelected ? s.color : "#cbd5e1" }}
                        />
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </FormField>
            </div>
          )}

          {/* Catatan / Keterangan Tambahan */}
          <div className="md:col-span-2">
            <FormField label="Catatan Tambahan (Opsional)" error={errors.notes?.message}>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Catatan tambahan untuk rincian tagihan ini..."
                rows={3}
                className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>
          </div>

          {/* Buttons */}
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
              className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-blue-600 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditMode ? "Simpan Perubahan" : "Terbitkan Tagihan"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
