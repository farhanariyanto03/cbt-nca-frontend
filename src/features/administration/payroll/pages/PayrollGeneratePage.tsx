import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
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
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxCollection,
} from "@/components/ui/combobox";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import NotAuthorized from "@/features/NotAuthorized";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import type { PayrollRateType } from "../types/payroll.types";
import { usePayrollPreview, useGeneratePayroll } from "../hooks/usePayrolls";
import { showConfirmation, showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { PayrollGenerateSessionsPreview } from "../components/generate/PayrollGenerateSessionsPreview";

type TentorOption = {
  value: string;
  label: string;
  tentor: Profile;
};

export default function PayrollGeneratePage() {
  usePageTitle("Slip Gaji Tentor");
  const navigate = useNavigate();

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("payrolls.create");

  // Default tanggal: awal bulan ini s/d akhir bulan ini
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

  const [selectedTentorId, setSelectedTentorId] = useState<string>("");
  const [periodStart, setPeriodStart] = useState<string>(firstDay);
  const [periodEnd, setPeriodEnd] = useState<string>(lastDay);

  // Tipe perhitungan tarif: per jam atau per sesi
  const [rateType, setRateType] = useState<PayrollRateType>("per_session");

  // Form inputan uang (Rupiah)
  const [customHourlyRate, setCustomHourlyRate] = useState<string>("");
  const [displayCustomHourlyRate, setDisplayCustomHourlyRate] = useState<string>("");

  const [bonusAmount, setBonusAmount] = useState<number>(0);
  const [displayBonusAmount, setDisplayBonusAmount] = useState<string>("");
  const [bonusNotes, setBonusNotes] = useState<string>("");

  const [deductionAmount, setDeductionAmount] = useState<number>(0);
  const [displayDeductionAmount, setDisplayDeductionAmount] = useState<string>("");
  const [deductionNotes, setDeductionNotes] = useState<string>("");

  const [notes, setNotes] = useState<string>("");

  // Fetch data tentor
  const { data: tentorsResponse } = useProfiles({
    user_type: "tentor",
    all: true,
  });

  const tentors = useMemo(() => {
    return Array.isArray(tentorsResponse?.data) ? tentorsResponse.data : [];
  }, [tentorsResponse]);

  const selectedTentor = useMemo(() => {
    return tentors.find((t) => t.id === selectedTentorId) || null;
  }, [tentors, selectedTentorId]);

  // Options untuk Combobox Tentor
  const tentorOptions: TentorOption[] = useMemo(() => {
    return tentors.map((t) => ({
      value: t.id,
      label: `${t.name}${t.session_rate ? ` (${formatRupiah(Number(t.session_rate))}/sesi)` : ""}`,
      tentor: t,
    }));
  }, [tentors]);

  const selectedTentorOption = useMemo(() => {
    return tentorOptions.find((o) => o.value === selectedTentorId) || null;
  }, [tentorOptions, selectedTentorId]);

  // Efektif rate
  const effectiveHourlyRate = useMemo(() => {
    if (customHourlyRate !== "") {
      return Number(customHourlyRate);
    }
    return selectedTentor?.session_rate ? Number(selectedTentor.session_rate) : 0;
  }, [customHourlyRate, selectedTentor]);

  // Preview query (hanya fetch ulang jika tentor atau periode berubah, tarif dihitung live di frontend)
  const previewParams = useMemo(() => {
    if (!selectedTentorId || !periodStart || !periodEnd) return null;
    return {
      tentor_id: selectedTentorId,
      period_start: periodStart,
      period_end: periodEnd,
    };
  }, [selectedTentorId, periodStart, periodEnd]);

  const { data: previewResponse, isLoading: isLoadingPreview } =
    usePayrollPreview(previewParams);

  const preview = previewResponse?.data;
  const rawItems = preview?.items || [];

  const computedItems = useMemo(() => {
    return rawItems.map((item) => {
      const amount =
        rateType === "per_session"
          ? effectiveHourlyRate
          : Math.round(Number(item.duration_hours || 0) * effectiveHourlyRate);
      return {
        ...item,
        session_rate: effectiveHourlyRate,
        amount,
      };
    });
  }, [rawItems, rateType, effectiveHourlyRate]);

  const computedTeachingHonor = useMemo(() => {
    if (computedItems.length === 0) return 0;
    return computedItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [computedItems]);

  const items = computedItems;

  const calculatedNet = Math.max(
    0,
    computedTeachingHonor + Number(bonusAmount || 0) - Number(deductionAmount || 0)
  );

  const generateMutation = useGeneratePayroll();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTentorId) {
      showErrorAlert("Perhatian", "Silakan pilih tentor terlebih dahulu.");
      return;
    }

    if (!items.length) {
      showErrorAlert(
        "Perhatian",
        "Tidak ada sesi mengajar yang berstatus Approved pada periode ini untuk digaji."
      );
      return;
    }

    showConfirmation(
      "Generate Slip Gaji?",
      `Buat slip gaji untuk ${selectedTentor?.name} sejumlah ${formatRupiah(
        calculatedNet
      )} (${items.length} sesi mengajar, tipe: ${rateType === "per_session" ? "Per Sesi" : "Per Jam"})?`,
      "Ya, Generate",
      "Batal",
      "question"
    ).then((res) => {
      if (res.isConfirmed) {
        generateMutation.mutate(
          {
            tentor_id: selectedTentorId,
            period_start: periodStart,
            period_end: periodEnd,
            rate_type: rateType,
            session_rate: effectiveHourlyRate,
            bonus_amount: Number(bonusAmount || 0),
            bonus_notes: bonusNotes.trim() || null,
            deduction_amount: Number(deductionAmount || 0),
            deduction_notes: deductionNotes.trim() || null,
            notes: notes.trim() || null,
          },
          {
            onSuccess: (data) => {
              showSuccessToast("Slip gaji berhasil dibuat dalam status Draft.");
              navigate(`/administrasi/payrolls/${data.data.id}`);
            },
            onError: (err: unknown) => {
              const apiMessage =
                err && typeof err === "object" && "response" in err
                  ? (err as { response?: { data?: { message?: string } } }).response?.data
                      ?.message
                  : "Gagal membuat slip gaji.";
              showErrorAlert("Gagal", apiMessage || "Gagal membuat slip gaji.");
            },
          }
        );
      }
    });
  };

  if (!canCreate) {
    return <NotAuthorized description="Anda tidak memiliki izin untuk membuat slip gaji tentor." />;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/administrasi/payrolls"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Slip Gaji Tentor
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kalkulasi otomatis honor mengajar berdasarkan sesi yang telah diverifikasi (Approved).
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri: Pengaturan Parameter & Penyesuaian (1 Kolom) */}
        <div className="lg:col-span-1 space-y-5">
          {/* 1. Parameter Penggajian */}
          <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                1. Parameter Penggajian
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                Pilih tentor dan rentang periode cut-off.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4 text-xs">
              {/* Pilih Tentor (Menggunakan Combobox) */}
              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Tentor <span className="text-rose-500">*</span>
                </Label>
                <Combobox<TentorOption>
                  items={tentorOptions}
                  value={selectedTentorOption}
                  onValueChange={(item) => {
                    setSelectedTentorId(item?.value || "");
                    const rate = item?.tentor?.session_rate
                      ? Number(item.tentor.session_rate)
                      : 0;
                    if (rate > 0) {
                      setCustomHourlyRate(String(rate));
                      setDisplayCustomHourlyRate(formatRupiahInput(rate));
                    } else {
                      setCustomHourlyRate("");
                      setDisplayCustomHourlyRate("");
                    }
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
                    placeholder="Cari atau pilih tentor..."
                    showTrigger
                    className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      <ComboboxEmpty>Tentor tidak ditemukan</ComboboxEmpty>
                      <ComboboxCollection>
                        {(item: TentorOption) => (
                          <ComboboxItem key={item.value} value={item} className="text-xs">
                            {item.label}
                          </ComboboxItem>
                        )}
                      </ComboboxCollection>
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              {/* Info Rekening & Tarif Tentor Terpilih */}
              {selectedTentor && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/30 p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 text-[11px]">Tarif Dasar Profil:</span>
                    <span className="font-bold text-blue-700 dark:text-blue-300">
                      {formatRupiah(Number(selectedTentor.session_rate || 0))}/Sesi
                    </span>
                  </div>
                  {selectedTentor.bank_account_number && (
                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-blue-200/50 dark:border-blue-900/50">
                      <span className="text-slate-500">Rekening:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {selectedTentor.bank_name} {selectedTentor.bank_account_number}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Periode Tanggal (Menggunakan DatePickerInput) */}
              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Tanggal Awal Periode <span className="text-rose-500">*</span>
                </Label>
                <DatePickerInput
                  id="period_start"
                  value={periodStart}
                  onChange={setPeriodStart}
                  placeholder="YYYY-MM-DD"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Tanggal Akhir Periode <span className="text-rose-500">*</span>
                </Label>
                <DatePickerInput
                  id="period_end"
                  value={periodEnd}
                  onChange={setPeriodEnd}
                  placeholder="YYYY-MM-DD"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
                />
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
                  <span className="text-[10px] text-slate-400 font-normal">Override (Opsional)</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                    Rp
                  </span>
                  <Input
                    type="text"
                    placeholder={
                      selectedTentor?.session_rate
                        ? formatRupiahInput(Number(selectedTentor.session_rate))
                        : "0"
                    }
                    value={displayCustomHourlyRate}
                    onChange={(e) => {
                      const formatted = formatRupiahInput(e.target.value);
                      setDisplayCustomHourlyRate(formatted);
                      const parsed = parseRupiah(formatted);
                      setCustomHourlyRate(formatted === "" ? "" : String(parsed));
                    }}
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
            selectedTentorId={selectedTentorId}
            isLoadingPreview={isLoadingPreview}
            preview={preview}
            items={items}
            teachingHonor={computedTeachingHonor}
            effectiveHourlyRate={effectiveHourlyRate}
            rateType={rateType}
            bonusAmount={bonusAmount}
            bonusNotes={bonusNotes}
            deductionAmount={deductionAmount}
            deductionNotes={deductionNotes}
            calculatedNet={calculatedNet}
            periodStart={periodStart}
            periodEnd={periodEnd}
          />

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/administrasi/payrolls"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
            >
              Batal
            </Link>
            <Button
              type="submit"
              disabled={generateMutation.isPending || items.length === 0}
              className="h-10 gap-2 rounded-xl text-white bg-blue-600 hover:bg-blue-500 px-5 text-[13px] font-semibold shadow-xs transition-all active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Membuat Slip Gaji...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Slip Gaji (Draft)</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
