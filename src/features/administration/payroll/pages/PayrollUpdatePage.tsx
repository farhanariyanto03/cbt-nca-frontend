import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Loader2,
  CheckCircle2,
  User,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type {
  PayrollRateType,
  PreviewPayrollItem,
  PreviewPayrollResult,
} from "../types/payroll.types";
import { usePayrollById, useUpdatePayroll } from "../hooks/usePayrolls";
import { showConfirmation, showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { PayrollGenerateSessionsPreview } from "../components/generate/PayrollGenerateSessionsPreview";

export default function PayrollUpdatePage() {
  const { id } = useParams<{ id: string }>();
  usePageTitle("Edit Slip Gaji Tentor");
  const navigate = useNavigate();

  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("payrolls.update");

  const { data: payrollResponse, isLoading } = usePayrollById(id);
  const payroll = payrollResponse?.data;

  // Form states
  const [rateType, setRateType] = useState<PayrollRateType>("hourly");
  const [customHourlyRate, setCustomHourlyRate] = useState<string>("");
  const [displayCustomHourlyRate, setDisplayCustomHourlyRate] = useState<string>("");

  const [bonusAmount, setBonusAmount] = useState<number>(0);
  const [displayBonusAmount, setDisplayBonusAmount] = useState<string>("");
  const [bonusNotes, setBonusNotes] = useState<string>("");

  const [deductionAmount, setDeductionAmount] = useState<number>(0);
  const [displayDeductionAmount, setDisplayDeductionAmount] = useState<string>("");
  const [deductionNotes, setDeductionNotes] = useState<string>("");

  const [notes, setNotes] = useState<string>("");

  // Sync initial data from existing payroll
  useEffect(() => {
    if (payroll) {
      setRateType((payroll.rate_type as PayrollRateType) || "hourly");
      const rateVal = payroll.hourly_rate || 0;
      setCustomHourlyRate(String(rateVal));
      setDisplayCustomHourlyRate(rateVal > 0 ? formatRupiahInput(rateVal) : "");

      const bonus = payroll.bonus_amount || 0;
      setBonusAmount(bonus);
      setDisplayBonusAmount(bonus > 0 ? formatRupiahInput(bonus) : "");
      setBonusNotes(payroll.bonus_notes || "");

      const deduction = payroll.deduction_amount || 0;
      setDeductionAmount(deduction);
      setDisplayDeductionAmount(deduction > 0 ? formatRupiahInput(deduction) : "");
      setDeductionNotes(payroll.deduction_notes || "");

      setNotes(payroll.notes || "");
    }
  }, [payroll]);

  // Efektif rate saat ini
  const effectiveHourlyRate = useMemo(() => {
    if (customHourlyRate !== "") {
      return Number(customHourlyRate);
    }
    return payroll?.hourly_rate ? Number(payroll.hourly_rate) : 0;
  }, [customHourlyRate, payroll]);

  // Hitung ulang items berdasarkan perubahan tarif/tipe secara interaktif di client
  const computedItems: PreviewPayrollItem[] = useMemo(() => {
    if (!payroll?.items) return [];
    return payroll.items.map((item) => {
      const isPerSession = rateType === "per_session";
      const amount = isPerSession
        ? effectiveHourlyRate
        : Math.round(Number(item.duration_hours) * effectiveHourlyRate);

      return {
        teaching_schedule_id: item.teaching_schedule_id || "",
        teaching_journal_id: item.teaching_journal_id || "",
        teaching_date: item.teaching_date,
        start_time: item.start_time,
        end_time: item.end_time,
        title: item.title,
        program_name: item.program_name,
        modul_name: item.modul_name,
        duration_minutes: item.duration_minutes,
        duration_hours: Number(item.duration_hours),
        rate_type: rateType,
        hourly_rate: effectiveHourlyRate,
        amount,
      };
    });
  }, [payroll?.items, rateType, effectiveHourlyRate]);

  const totalTeachingHonor = useMemo(() => {
    return computedItems.reduce((acc, it) => acc + it.amount, 0);
  }, [computedItems]);

  const totalHours = useMemo(() => {
    return computedItems.reduce((acc, it) => acc + it.duration_hours, 0);
  }, [computedItems]);

  const previewMock: PreviewPayrollResult = useMemo(
    () => ({
      tentor: {
        id: payroll?.tentor?.id || "",
        name: payroll?.tentor?.name || "",
        phone: payroll?.tentor?.phone,
        bank_name: payroll?.tentor?.bank_name,
        bank_account_number: payroll?.tentor?.bank_account_number,
        bank_account_holder: payroll?.tentor?.bank_account_holder,
        hourly_rate: effectiveHourlyRate,
      },
      period_start: payroll?.period_start || "",
      period_end: payroll?.period_end || "",
      rate_type: rateType,
      total_sessions: computedItems.length,
      total_hours: totalHours,
      hourly_rate: effectiveHourlyRate,
      teaching_honor: totalTeachingHonor,
      items: computedItems,
    }),
    [payroll, rateType, effectiveHourlyRate, computedItems, totalHours, totalTeachingHonor]
  );

  const calculatedNet = Math.max(
    0,
    totalTeachingHonor + Number(bonusAmount || 0) - Number(deductionAmount || 0)
  );

  const updateMutation = useUpdatePayroll();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payroll) return;

    showConfirmation(
      "Simpan Perubahan Slip Gaji?",
      `Perbarui slip gaji ${payroll.payroll_number} sejumlah ${formatRupiah(calculatedNet)}?`,
      "Ya, Simpan",
      "Batal",
      "question"
    ).then((res) => {
      if (res.isConfirmed) {
        updateMutation.mutate(
          {
            id: payroll.id,
            payload: {
              rate_type: rateType,
              hourly_rate: effectiveHourlyRate,
              bonus_amount: Number(bonusAmount || 0),
              bonus_notes: bonusNotes.trim() || null,
              deduction_amount: Number(deductionAmount || 0),
              deduction_notes: deductionNotes.trim() || null,
              notes: notes.trim() || null,
            },
          },
          {
            onSuccess: () => {
              showSuccessToast("Slip gaji berhasil diperbarui.");
              navigate(`/administrasi/payrolls/${payroll.id}`);
            },
            onError: (err: unknown) => {
              const apiMessage =
                err && typeof err === "object" && "response" in err
                  ? (err as { response?: { data?: { message?: string } } }).response?.data
                      ?.message
                  : "Gagal memperbarui slip gaji.";
              showErrorAlert("Gagal", apiMessage || "Gagal memperbarui slip gaji.");
            },
          }
        );
      }
    });
  };

  if (!canUpdate) {
    return <NoPermission description="Anda tidak memiliki izin untuk mengedit slip gaji tentor." />;
  }

  if (isLoading || !payroll) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <TableSkeleton rowCount={6} />
      </div>
    );
  }

  if (payroll.status !== "draft") {
    return (
      <div className="max-w-xl mx-auto mt-12 text-center p-8 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Slip Gaji Tidak Dapat Diedit
        </h2>
        <p className="text-xs text-slate-500">
          Hanya slip gaji dengan status <strong>Draft</strong> yang dapat diedit. Slip gaji ini
          berstatus <strong>{payroll.status}</strong>.
        </p>
        <Link to={`/administrasi/payrolls/${payroll.id}`}>
          <Button variant="outline" className="rounded-xl text-xs mt-2">
            Kembali ke Detail Slip Gaji
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/administrasi/payrolls/${payroll.id}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Edit2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <span>Edit Slip Gaji Tentor: {payroll.payroll_number}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sesuaikan tarif, sistem perhitungan, bonus tambahan, atau potongan kasbon.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Pengaturan Parameter & Penyesuaian (1 Kolom) */}
        <div className="lg:col-span-1 space-y-5">
          {/* 1. Parameter Penggajian */}
          <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1. Parameter Penggajian
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Informasi tentor dan penyesuaian tarif sesi mengajar.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-xs">
              {/* Info Tentor Terpilih */}
              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Tentor
                </Label>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 shrink-0">
                    <User className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {payroll.tentor?.name || "Tentor"}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {payroll.tentor?.phone || "No HP tidak tercatat"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Info Rekening Tentor */}
              {payroll.tentor?.bank_account_number && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/30 p-3 text-xs space-y-1">
                  <span className="text-slate-500 text-[11px]">Rekening Pembayaran:</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {payroll.tentor.bank_name} {payroll.tentor.bank_account_number}{" "}
                    {payroll.tentor.bank_account_holder && `(a.n ${payroll.tentor.bank_account_holder})`}
                  </p>
                </div>
              )}

              {/* Info Periode */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-3 text-xs flex justify-between items-center">
                <span className="text-slate-500">Periode Mengajar:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {payroll.period_start} s/d {payroll.period_end}
                </span>
              </div>

              {/* Tipe Tarif & Override Tarif (Format Rupiah) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                    Sistem Tarif
                  </Label>
                  <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-50 dark:bg-slate-900 text-xs">
                    <button
                      type="button"
                      onClick={() => setRateType("hourly")}
                      className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer text-xs ${
                        rateType === "hourly"
                          ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-bold"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      Per Jam
                    </button>
                    <button
                      type="button"
                      onClick={() => setRateType("per_session")}
                      className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer text-xs ${
                        rateType === "per_session"
                          ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-bold"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      Per Sesi
                    </button>
                  </div>
                </div>

                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between pt-1">
                  <span>
                    {rateType === "per_session" ? "Tarif / Sesi Sesi Ini" : "Tarif / Jam Sesi Ini"}
                  </span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                    Rp
                  </span>
                  <Input
                    type="text"
                    value={displayCustomHourlyRate}
                    onChange={(e) => {
                      const formatted = formatRupiahInput(e.target.value);
                      setDisplayCustomHourlyRate(formatted);
                      const parsed = parseRupiah(formatted);
                      setCustomHourlyRate(formatted === "" ? "" : String(parsed));
                    }}
                    placeholder="0"
                    className="h-10 pl-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium placeholder:text-slate-400"
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  {rateType === "per_session"
                    ? "Honor setiap sesi bernilai flat sesuai tarif tanpa dikalikan durasi jam."
                    : "Honor setiap sesi dihitung pro-rata berdasarkan durasi jam mengajar."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 2. Penyesuaian Honor */}
          <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                2. Penyesuaian Honor
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Bonus tambahan atau potongan kasbon.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-xs">
              {/* Bonus (Format Rupiah) */}
              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                  + Tambahan Bonus (Rp)
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                    Rp
                  </span>
                  <Input
                    type="text"
                    value={displayBonusAmount}
                    onChange={(e) => {
                      const formatted = formatRupiahInput(e.target.value);
                      setDisplayBonusAmount(formatted);
                      setBonusAmount(parseRupiah(formatted));
                    }}
                    placeholder="0"
                    className="h-10 pl-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium placeholder:text-slate-400"
                  />
                </div>
                <Input
                  type="text"
                  value={bonusNotes}
                  onChange={(e) => setBonusNotes(e.target.value)}
                  placeholder="Alasan bonus (opsional)"
                  className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>

              {/* Potongan (Format Rupiah) */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Label className="text-[12px] font-semibold text-rose-600 dark:text-rose-400">
                  - Potongan Kasbon/Denda (Rp)
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                    Rp
                  </span>
                  <Input
                    type="text"
                    value={displayDeductionAmount}
                    onChange={(e) => {
                      const formatted = formatRupiahInput(e.target.value);
                      setDisplayDeductionAmount(formatted);
                      setDeductionAmount(parseRupiah(formatted));
                    }}
                    placeholder="0"
                    className="h-10 pl-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium placeholder:text-slate-400"
                  />
                </div>
                <Input
                  type="text"
                  value={deductionNotes}
                  onChange={(e) => setDeductionNotes(e.target.value)}
                  placeholder="Alasan potongan (opsional)"
                  className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>

              {/* Catatan Slip */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Catatan Slip Gaji
                </Label>
                <Textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan untuk tentor..."
                  className="w-full text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kolom Kanan: Live Preview Daftar Sesi & Total (2 Kolom) */}
        <div className="lg:col-span-2 space-y-4">
          <PayrollGenerateSessionsPreview
            selectedTentorId={payroll.tentor_id}
            isLoadingPreview={false}
            preview={previewMock}
            items={computedItems}
            effectiveHourlyRate={effectiveHourlyRate}
            rateType={rateType}
            bonusAmount={bonusAmount}
            bonusNotes={bonusNotes}
            deductionAmount={deductionAmount}
            deductionNotes={deductionNotes}
            calculatedNet={calculatedNet}
            periodStart={payroll.period_start}
            periodEnd={payroll.period_end}
          />

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to={`/administrasi/payrolls/${payroll.id}`}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
            >
              Batal
            </Link>
            <Button
              type="submit"
              disabled={updateMutation.isPending || computedItems.length === 0}
              className="h-10 gap-2 rounded-xl text-white bg-blue-600 hover:bg-blue-500 px-5 text-[13px] font-semibold shadow-xs transition-all active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyimpan Perubahan...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

