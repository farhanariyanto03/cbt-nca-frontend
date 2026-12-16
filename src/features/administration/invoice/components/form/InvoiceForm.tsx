// Form utama pembuatan dan pembaruan tagihan siswa: mengelola state form dan menyusun bagian siswa, program, paket/cicilan, nominal, status, serta catatan.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calculator, Loader2, Save, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MonthPicker } from "@/components/ui/month-picker";
import { DatePickerInput } from "@/components/ui/date-picker";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { invoiceSchema, type InvoiceFormValues } from "../../schemas/invoice.schema";
import type { Invoice, InvoiceStatus } from "../../types/invoice.types";
import type { BillingCycle, Profile } from "@/features/master-data/profile/types/profile.types";
import type { Program } from "@/features/master-data/programs/types/program.type";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";
import { InvoiceFormField } from "./InvoiceFormField";
import { InvoiceProgramSelector } from "./InvoiceProgramSelector";
import { InvoicePackageAndInstallmentFields } from "./InvoicePackageAndInstallmentFields";
import {
  computeProgramSubtotal,
  computeSyncedDueDate,
  formatCoverageRange,
  resolveEnrolledPrograms,
  type ComboboxOption,
  type EnrolledProgramItem,
} from "./invoice-form.helpers";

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

  const students = useMemo(
    () => profiles.filter((p) => (p.user_type || "").toLowerCase() === "student"),
    [profiles]
  );

  const studentOptions: ComboboxOption[] = useMemo(
    () => students.map((p) => ({ value: p.id, label: p.name })),
    [students]
  );

  const globalProgramOptions: ComboboxOption[] = useMemo(
    () => globalPrograms.map((prog) => ({ value: prog.id, label: formatProgramLabel(prog) })),
    [globalPrograms]
  );

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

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
      due_date: initialData?.due_date || todayStr,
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
  const discount = watch("discount") || 0;
  const currentStatus = watch("status") || "unpaid";
  const finalTotal = Math.max(0, Number(amount) - Number(discount));

  const coverageRangeLabel = useMemo(
    () => formatCoverageRange(billingPeriod, periodMonths),
    [billingPeriod, periodMonths]
  );

  const [showManualCatalog, setShowManualCatalog] = useState(false);
  const [isCombinedMode, setIsCombinedMode] = useState(false);
  const [unitQtyMap, setUnitQtyMap] = useState<Record<string, number>>({});

  const selectedStudent = useMemo(
    () => students.find((item) => item.id === selectedProfileId) ?? null,
    [students, selectedProfileId]
  );

  const enrolledPrograms: EnrolledProgramItem[] = useMemo(
    () => resolveEnrolledPrograms(selectedStudent),
    [selectedStudent]
  );

  const totalEnrolledPrice = useMemo(
    () =>
      enrolledPrograms.reduce(
        (sum, p) => sum + computeProgramSubtotal(p, periodMonths, unitQtyMap),
        0
      ),
    [enrolledPrograms, periodMonths, unitQtyMap]
  );

  const selectedStudentOption = useMemo(
    () => studentOptions.find((item) => item.value === selectedProfileId) ?? null,
    [studentOptions, selectedProfileId]
  );

  const selectedGlobalProgramOption = useMemo(
    () => globalProgramOptions.find((item) => item.value === selectedProgramId) ?? null,
    [globalProgramOptions, selectedProgramId]
  );

  const handleCombineAllPrograms = () => {
    setIsCombinedMode(true);
    setValue("program_id", null, { shouldValidate: true });
    setValue("amount", totalEnrolledPrice, { shouldValidate: true });
    const progNames = enrolledPrograms.map((p) => p.name).join(" + ");
    setValue("title", `Tagihan Masuk / SPP - ${progNames}`, { shouldValidate: true });
  };

  const handleProgramPick = (
    progId: string,
    progName: string,
    progPrice: number,
    billingCycle: BillingCycle = "monthly"
  ) => {
    setIsCombinedMode(false);
    setValue("program_id", progId, { shouldValidate: true });
    const qty =
      billingCycle === "daily" || billingCycle === "weekly"
        ? Math.max(1, unitQtyMap[progId] ?? 1)
        : periodMonths;
    setValue("amount", (progPrice ?? 0) * qty, { shouldValidate: true });
    const curTitle = watch("title");
    if (!curTitle || curTitle.startsWith("Tagihan SPP") || curTitle.startsWith("Tagihan Masuk")) {
      setValue("title", `Tagihan SPP - ${progName}`, { shouldValidate: true });
    }
  };

  const handleUnitQtyChange = (progId: string, rawQty: number) => {
    const qty = rawQty <= 0 ? 0 : rawQty;
    const nextQtyMap = { ...unitQtyMap, [progId]: qty };
    setUnitQtyMap(nextQtyMap);

    if (isCombinedMode) {
      const nextTotal = enrolledPrograms.reduce(
        (sum, p) => sum + computeProgramSubtotal(p, periodMonths, nextQtyMap),
        0
      );
      setValue("amount", nextTotal, { shouldValidate: true });
    } else if (selectedProgramId === progId) {
      const item = enrolledPrograms.find((p) => p.id === progId);
      if (item) {
        setValue("amount", computeProgramSubtotal(item, periodMonths, nextQtyMap), {
          shouldValidate: true,
        });
      }
    }
  };

  const handlePeriodMonthsChange = (months: number) => {
    setValue("period_months", months, { shouldValidate: true });
    setValue("due_date", computeSyncedDueDate(billingPeriod, months, todayStr), {
      shouldValidate: true,
    });
    if (isCombinedMode && enrolledPrograms.length > 0) {
      const nextTotal = enrolledPrograms.reduce(
        (sum, p) => sum + computeProgramSubtotal(p, months, unitQtyMap),
        0
      );
      setValue("amount", nextTotal, { shouldValidate: true });
    } else if (selectedProgramId) {
      const enrolled = enrolledPrograms.find((p) => p.id === selectedProgramId);
      if (enrolled) {
        setValue("amount", computeProgramSubtotal(enrolled, months, unitQtyMap), {
          shouldValidate: true,
        });
      } else {
        const prog = globalPrograms.find((p) => p.id === selectedProgramId);
        if (prog && prog.price > 0) {
          setValue("amount", Number(prog.price) * months, { shouldValidate: true });
        }
      }
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setValue("profile_id", studentId, { shouldValidate: true });
    setUnitQtyMap({});

    if (!studentId) {
      setValue("program_id", null, { shouldValidate: true });
      setShowManualCatalog(false);
      setIsCombinedMode(false);
      return;
    }

    const studentObj = students.find((s) => s.id === studentId) ?? null;
    const programsList = resolveEnrolledPrograms(studentObj);

    if (programsList.length === 1) {
      setIsCombinedMode(false);
      const prog = programsList[0];
      setValue("program_id", prog.id, { shouldValidate: true });
      setValue("amount", computeProgramSubtotal(prog, periodMonths, {}), { shouldValidate: true });
      const curTitle = watch("title");
      if (!curTitle || curTitle.startsWith("Tagihan SPP") || curTitle.startsWith("Tagihan Masuk")) {
        setValue("title", `Tagihan SPP - ${prog.name}`, { shouldValidate: true });
      }
    } else if (programsList.length > 1) {
      setIsCombinedMode(true);
      setValue("program_id", null, { shouldValidate: true });
      const totalCombined = programsList.reduce(
        (sum, p) => sum + computeProgramSubtotal(p, periodMonths, {}),
        0
      );
      setValue("amount", totalCombined, { shouldValidate: true });
      const progNames = programsList.map((p) => p.name).join(" + ");
      setValue("title", `Tagihan Masuk / SPP - ${progNames}`, { shouldValidate: true });
    } else {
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
        due_date: initialData.due_date || todayStr,
        status: initialData.status || "unpaid",
        notes: initialData.notes || "",
      });
    }
  }, [initialData, todayStr, currentMonthStr, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          <InvoiceFormField label="Pilih Siswa" required error={errors.profile_id?.message}>
            {isEditMode ? (
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 text-xs text-slate-700 dark:text-slate-300">
                <User className="h-4 w-4 text-slate-400" />
                <span className="font-semibold">
                  {initialData?.profile?.name ||
                    initialData?.student?.name ||
                    selectedStudentOption?.label ||
                    "Siswa Terpilih"}
                </span>
                <span className="ml-auto text-[11px] text-slate-400">(Terkunci saat edit)</span>
              </div>
            ) : (
              <Combobox<ComboboxOption>
                items={studentOptions}
                value={selectedStudentOption}
                onValueChange={(item) => handleStudentSelect(item ? item.value : "")}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
                filter={(item, query) =>
                  item.label.toLowerCase().includes(query.toLowerCase().trim())
                }
              >
                <ComboboxInput
                  placeholder={
                    isLoadingProfiles ? "Memuat daftar siswa..." : "Cari nama atau email siswa..."
                  }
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
          </InvoiceFormField>

          <InvoiceFormField label="Program Belajar Siswa" error={errors.program_id?.message}>
            <InvoiceProgramSelector
              isEditMode={isEditMode}
              selectedProfileId={selectedProfileId}
              selectedProgramId={selectedProgramId}
              initialProgramName={initialData?.program?.name}
              initialProfilePrograms={resolveEnrolledPrograms(initialData?.profile ?? null)}
              currentAmount={Number(amount || 0)}
              showManualCatalog={showManualCatalog}
              setShowManualCatalog={setShowManualCatalog}
              isCombinedMode={isCombinedMode}
              enrolledPrograms={enrolledPrograms}
              totalEnrolledPrice={totalEnrolledPrice}
              periodMonths={periodMonths}
              unitQtyMap={unitQtyMap}
              globalPrograms={globalPrograms}
              globalProgramOptions={globalProgramOptions}
              selectedGlobalProgramOption={selectedGlobalProgramOption}
              onClearProgram={() => setValue("program_id", null, { shouldValidate: true })}
              onCombineAll={handleCombineAllPrograms}
              onPickProgram={handleProgramPick}
              onUnitQtyChange={handleUnitQtyChange}
            />
          </InvoiceFormField>

          <div className="md:col-span-2">
            <InvoiceFormField label="Nama Tagihan" required error={errors.title?.message}>
              <Input
                id="title"
                {...register("title")}
                placeholder="Contoh: Tagihan SPP Oktober 2026 / Biaya Pendaftaran & Buku Modul..."
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.title ? "border-red-500" : ""
                }`}
              />
            </InvoiceFormField>
          </div>

          <InvoiceFormField
            label="Periode Bulan Tagihan"
            required
            error={errors.billing_period?.message}
          >
            <MonthPicker
              id="billing_period"
              value={watch("billing_period") || ""}
              onChange={(val) => {
                setValue("billing_period", val, { shouldValidate: true });
                if (periodMonths > 1) {
                  setValue("due_date", computeSyncedDueDate(val, periodMonths, todayStr), {
                    shouldValidate: true,
                  });
                }
              }}
              placeholder="Pilih Periode Bulan Tagihan"
              error={Boolean(errors.billing_period)}
            />
          </InvoiceFormField>

          <InvoiceFormField label="Tanggal Jatuh Tempo" required error={errors.due_date?.message}>
            <DatePickerInput
              id="due_date"
              value={watch("due_date")}
              onChange={(val) => setValue("due_date", val, { shouldValidate: true })}
              error={Boolean(errors.due_date)}
              placeholder="YYYY-MM-DD"
            />
          </InvoiceFormField>

          <InvoicePackageAndInstallmentFields
            periodMonths={periodMonths}
            coverageRangeLabel={coverageRangeLabel}
            installmentCount={installmentCount}
            periodError={errors.period_months?.message}
            installmentError={errors.installment_count?.message}
            onPeriodMonthsChange={handlePeriodMonthsChange}
            onInstallmentChange={(count) =>
              setValue("installment_count", count, { shouldValidate: true })
            }
          />

          <InvoiceFormField label="Nominal Tagihan (Rp)" required error={errors.amount?.message}>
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
          </InvoiceFormField>

          <InvoiceFormField label="Potongan / Diskon (Rp)" error={errors.discount?.message}>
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
          </InvoiceFormField>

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

          {isEditMode && (
            <div className="md:col-span-2">
              <InvoiceFormField label="Status Tagihan" error={errors.status?.message}>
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
                          setValue("status", s.value as InvoiceStatus, { shouldValidate: true })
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
              </InvoiceFormField>
            </div>
          )}

          <div className="md:col-span-2">
            <InvoiceFormField label="Catatan Tambahan (Opsional)" error={errors.notes?.message}>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Catatan tambahan untuk rincian tagihan ini..."
                rows={3}
                className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </InvoiceFormField>
          </div>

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
