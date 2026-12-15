import { Clock, Loader2, AlertCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { formatRupiah } from "@/lib/format-price";
import type {
  PreviewPayrollItem,
  PreviewPayrollResult,
  PayrollRateType,
} from "../../types/payroll.types";

export interface PayrollGenerateSessionsPreviewProps {
  selectedTentorId: string;
  isLoadingPreview: boolean;
  preview?: PreviewPayrollResult | null;
  items: PreviewPayrollItem[];
  teachingHonor?: number;
  effectiveHourlyRate: number;
  rateType?: PayrollRateType;
  bonusAmount: number;
  bonusNotes?: string;
  deductionAmount: number;
  deductionNotes?: string;
  calculatedNet: number;
  periodStart: string;
  periodEnd: string;
}

export function PayrollGenerateSessionsPreview({
  selectedTentorId,
  isLoadingPreview,
  preview,
  items,
  teachingHonor,
  effectiveHourlyRate,
  rateType = "per_session",
  bonusAmount,
  bonusNotes,
  deductionAmount,
  deductionNotes,
  calculatedNet,
  periodStart,
  periodEnd,
}: PayrollGenerateSessionsPreviewProps) {
  const isPerSession = rateType === "per_session";

  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <span>Sesi Mengajar yang Memenuhi Syarat</span>
            {items.length > 0 && (
              <span className="rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-[11px] px-2.5 py-0.5 font-bold">
                {items.length} Sesi
              </span>
            )}
          </CardTitle>
          <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Hanya sesi berstatus <strong>Approved</strong> yang belum digaji pada periode ini.
          </CardDescription>
        </div>

        {isLoadingPreview && (
          <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Mengkalkulasi...</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {!selectedTentorId ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Silakan pilih tentor terlebih dahulu untuk melihat pratinjau sesi mengajar.
          </div>
        ) : isLoadingPreview ? (
          <div className="p-10 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <span>Memuat data sesi mengajar...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 space-y-2">
            <AlertCircle className="h-8 w-8 text-amber-500 mx-auto" />
            <p className="font-bold text-slate-800 dark:text-slate-200">
              Tidak Ditemukan Sesi Mengajar Approved
            </p>
            <p className="text-slate-400 max-w-sm mx-auto">
              Tentor ini belum memiliki jurnal mengajar berstatus Approved pada rentang tanggal{" "}
              <strong>{periodStart}</strong> s/d <strong>{periodEnd}</strong>, atau semua sesi telah dibayar di slip gaji lain.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Tanggal & Waktu</th>
                  <th className="px-5 py-3">Materi / Kelas</th>
                  <th className="px-5 py-3 text-center">Durasi</th>
                  <th className="px-5 py-3 text-right">
                    {isPerSession ? "Tarif / Sesi" : "Tarif / Jam"}
                  </th>
                  <th className="px-5 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        {item.teaching_date}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {item.start_time} - {item.end_time}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                        {item.title}
                      </span>
                      {(item.program_name || item.modul_name) && (
                        <span className="text-[11px] text-slate-400 block">
                          {item.program_name} {item.modul_name ? `• ${item.modul_name}` : ""}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      <span className="inline-flex rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-bold text-blue-700 dark:text-blue-300">
                        {item.duration_hours} Jam
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        ({item.duration_minutes} mnt)
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {formatRupiah(item.session_rate)}
                      <span className="text-[10px] text-slate-400 block">
                        {isPerSession ? "/sesi" : "/jam"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap font-bold text-slate-900 dark:text-slate-100">
                      {formatRupiah(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      {/* Rekap Total Honor */}
      {items.length > 0 && (
        <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-5 sm:p-6 space-y-2.5 text-xs">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>
              Subtotal Honor Mengajar (
              {isPerSession
                ? `${items.length} Sesi @ ${formatRupiah(effectiveHourlyRate)}/sesi`
                : `${preview?.total_hours} Jam @ ${formatRupiah(effectiveHourlyRate)}/jam`}
              ):
            </span>
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {formatRupiah(teachingHonor ?? preview?.teaching_honor)}
            </span>
          </div>

          {Number(bonusAmount) > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>+ Tambahan Bonus {bonusNotes ? `(${bonusNotes})` : ""}:</span>
              <span className="font-bold">+{formatRupiah(Number(bonusAmount))}</span>
            </div>
          )}

          {Number(deductionAmount) > 0 && (
            <div className="flex justify-between text-rose-600 dark:text-rose-400">
              <span>- Potongan {deductionNotes ? `(${deductionNotes})` : ""}:</span>
              <span className="font-bold">-{formatRupiah(Number(deductionAmount))}</span>
            </div>
          )}

          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-center text-sm font-bold text-slate-900 dark:text-slate-100">
            <span className="text-sm font-semibold">Total yang Diterima (Take Home Pay):</span>
            <span className="text-xl font-black text-blue-600 dark:text-blue-400">
              {formatRupiah(calculatedNet)}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
