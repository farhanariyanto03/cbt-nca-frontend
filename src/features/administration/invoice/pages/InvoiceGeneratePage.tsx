import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Loader2, CalendarRange, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxCollection,
} from "@/components/ui/combobox";
import { useGenerateMonthlyInvoices } from "../hooks/useInvoices";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import type { Program } from "@/features/master-data/programs/types/program.type";
import { showConfirmation, showErrorAlert } from "@/components/ui/sweet-alert";
import { showSuccessToast } from "@/components/ui/toast";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";
import { MonthPicker } from "@/components/ui/month-picker";
import { DatePickerInput } from "@/components/ui/date-picker";

type ComboboxOption = {
  value: string;
  label: string;
};

export default function InvoiceGeneratePage() {
  usePageTitle("Generate Tagihan Bulanan");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canGenerate = hasPermission("invoices.generate") || hasPermission("invoices.create");

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const defaultDueDateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-10`;

  const [billingPeriod, setBillingPeriod] = useState(currentMonthStr);
  const [dueDate, setDueDate] = useState(defaultDueDateStr);
  const [titlePrefix, setTitlePrefix] = useState("SPP Bimbel");
  const [programId, setProgramId] = useState<string>("");
  const [mode, setMode] = useState<"combined" | "separate">("combined");

  const { data: programsResponse } = usePrograms({ all: true });
  const programs: Program[] = Array.isArray(programsResponse?.data) ? programsResponse.data : [];

  const programOptions: ComboboxOption[] = useMemo(() => {
    return [
      { value: "", label: "Semua Program (Seluruh Siswa Aktif)" },
      ...programs.map((p: Program) => ({
        value: p.id,
        label: p.name,
      })),
    ];
  }, [programs]);

  const selectedProgramItem = useMemo(() => {
    return programOptions.find((p: ComboboxOption) => p.value === programId) ?? programOptions[0];
  }, [programOptions, programId]);

  const generateMutation = useGenerateMonthlyInvoices();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!billingPeriod) {
      showErrorAlert("Perhatian", "Pilih periode bulan tagihan terlebih dahulu.");
      return;
    }
    if (!dueDate) {
      showErrorAlert("Perhatian", "Tentukan tanggal jatuh tempo tagihan.");
      return;
    }

    const confirm = await showConfirmation(
      "Konfirmasi Generate Tagihan",
      `Apakah Anda yakin ingin menerbitkan tagihan bulanan untuk periode ${billingPeriod}?`,
      "Ya, Terbitkan",
      "Batal"
    );
    if (!confirm.isConfirmed) return;

    generateMutation.mutate(
      {
        billing_period: billingPeriod,
        due_date: dueDate,
        title_prefix: titlePrefix || undefined,
        program_id: programId || undefined,
        use_program_price: true,
        mode: mode,
        merge_programs: mode === "combined",
      },
      {
        onSuccess: (res) => {
          const result = res.data;
          if (result?.created_count === 0) {
            showErrorAlert(
              "Tagihan Sudah Ada",
              `Tagihan untuk periode ${result?.month_name || billingPeriod} sudah pernah diterbitkan sebelumnya (${result?.skipped_count ?? 0} siswa sudah memiliki tagihan). Tidak dapat membuat tagihan duplikat.`
            );
            return;
          }

          showSuccessToast(
            `Berhasil menerbitkan ${result?.created_count ?? 0} tagihan untuk periode ${result?.month_name || billingPeriod}`
          );
          navigate("/administrasi/invoices");
        },
        onError: (err: unknown) => {
          const axiosErr = err as {
            response?: {
              data?: {
                message?: string;
                errors?: Record<string, string[]>;
              };
            };
          };
          const validationErrors = axiosErr?.response?.data?.errors;
          const firstValidationErr = validationErrors ? Object.values(validationErrors).flat()[0] : undefined;
          const apiMsg = firstValidationErr || axiosErr?.response?.data?.message;

          showErrorAlert(
            "Tagihan Sudah Ada",
            apiMsg || `Tagihan untuk periode ${billingPeriod} sudah pernah diterbitkan sebelumnya.`
          );
        },
      }
    );
  };

  if (!canGenerate) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk melakukan generate tagihan massal." />
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/administrasi/invoices"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>Generate Tagihan Bulanan</span>
          </h1>
          <p className="text-[13px] text-slate-400">
            Terbitkan tagihan SPP massal untuk seluruh siswa aktif pada periode bulan tertentu
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-6">
            {/* Periode Bulan Tagihan */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="billing_period" className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Periode Bulan Tagihan <span className="text-red-400">*</span>
              </Label>
              <MonthPicker
                id="billing_period"
                value={billingPeriod}
                onChange={setBillingPeriod}
                placeholder="Pilih Bulan Tagihan"
              />
              <p className="text-[11.5px] text-slate-400">
                Pilih periode bulan tagihan SPP siswa
              </p>
            </div>

            {/* Tanggal Jatuh Tempo */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="due_date" className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Tanggal Jatuh Tempo <span className="text-red-400">*</span>
              </Label>
              <DatePickerInput
                id="due_date"
                value={dueDate}
                onChange={setDueDate}
                placeholder="YYYY-MM-DD"
              />
              <p className="text-[11.5px] text-slate-400">
                Batas akhir waktu pembayaran siswa
              </p>
            </div>

            {/* Judul Tagihan Prefix */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title_prefix" className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Nama Tagihan
              </Label>
              <Input
                id="title_prefix"
                type="text"
                placeholder="Contoh: SPP Bimbel / Tagihan Bulanan"
                value={titlePrefix}
                onChange={(e) => setTitlePrefix(e.target.value)}
                className="h-10 text-[13px] rounded-xl border-slate-200 dark:border-slate-800"
              />
            </div>

            {/* Filter Program (Combobox) */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Filter Target Program
              </Label>
              <Combobox<ComboboxOption>
                items={programOptions}
                value={selectedProgramItem}
                onValueChange={(item) => {
                  setProgramId(item ? item.value : "");
                }}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
                filter={(item, query) => {
                  const q = query.toLowerCase().trim();
                  if (!q) return true;
                  return item.label.toLowerCase().includes(q);
                }}
              >
                <ComboboxInput placeholder="Pilih program atau semua siswa..." showClear />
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
              <p className="text-[11.5px] text-slate-400">
                Pilih program spesifik atau biarkan kosong untuk semua siswa aktif
              </p>
            </div>

            {/* Mode Penggabungan Multi Program */}
            <div className="md:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Ketentuan Siswa Multi-Program
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div
                  onClick={() => setMode("combined")}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${mode === "combined"
                      ? "border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30 ring-2 ring-blue-500/20"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                    }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <input
                      type="radio"
                      id="mode_combined"
                      name="generate_mode"
                      checked={mode === "combined"}
                      onChange={() => setMode("combined")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <Label htmlFor="mode_combined" className="text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                      Gabung Jadi 1 Tagihan Total (Rekomendasi)
                    </Label>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 pl-6 leading-relaxed">
                    Menghitung total seluruh program yang diambil siswa ke dalam 1 invoice per bulan, dengan rincian biaya program tercantum di deskripsi.
                  </p>
                </div>

                <div
                  onClick={() => setMode("separate")}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${mode === "separate"
                      ? "border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30 ring-2 ring-blue-500/20"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                    }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <input
                      type="radio"
                      id="mode_separate"
                      name="generate_mode"
                      checked={mode === "separate"}
                      onChange={() => setMode("separate")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <Label htmlFor="mode_separate" className="text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                      Pisah 1 Invoice per Program
                    </Label>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 pl-6 leading-relaxed">
                    Menerbitkan beberapa berkas invoice tagihan terpisah untuk setiap program yang diikuti oleh siswa.
                  </p>
                </div>
              </div>
            </div>

            {/* Informasi Tarif Otomatis */}
            <div className="md:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 p-3.5 text-xs text-blue-700 dark:text-blue-300">
                <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-blue-900 dark:text-blue-100 font-semibold">Tarif Otomatis:</strong> Nominal tagihan seluruh siswa dihitung otomatis mengikuti tarif nominal program aktif yang terdaftar di master data.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="md:col-span-2 flex justify-end items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/administrasi/invoices"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
              >
                Batal
              </Link>
              <Button
                type="submit"
                disabled={generateMutation.isPending}
                className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses Generate...</span>
                  </>
                ) : (
                  <>
                    <CalendarRange className="h-4 w-4" />
                    <span>Mulai Terbitkan Tagihan</span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
