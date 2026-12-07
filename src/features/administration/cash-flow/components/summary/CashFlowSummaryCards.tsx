import { ArrowDownLeft, ArrowUpRight, Scale, Wallet } from "lucide-react";
import { formatRupiah } from "@/lib/format-price";
import type { CashFlowSummary } from "../../types/cash-flow.types";

interface CashFlowSummaryCardsProps {
  summary?: CashFlowSummary | null;
  isLoading?: boolean;
}

export function CashFlowSummaryCards({
  summary,
  isLoading = false,
}: CashFlowSummaryCardsProps) {
  const totalIn = summary?.total_in ?? 0;
  const totalOut = summary?.total_out ?? 0;
  const netCash = summary?.net_cash_flow ?? (totalIn - totalOut);
  const isNetPositive = netCash >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Pemasukan */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-950/60 bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-transparent p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 uppercase">
              Total Pemasukan (Masuk)
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-8 w-36 animate-pulse rounded-lg bg-emerald-200/50 dark:bg-emerald-800/40" />
              ) : (
                <h3 className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300">
                  {formatRupiah(totalIn)}
                </h3>
              )}
            </div>
            <p className="mt-1 text-[11.5px] text-emerald-600/80 dark:text-emerald-400/80">
              Uang les/SPP siswa & mutasi kas masuk
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <ArrowDownLeft className="h-6 w-6 stroke-[2.5]" />
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />
      </div>

      {/* Total Pengeluaran */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-100 dark:border-rose-950/60 bg-linear-to-br from-rose-500/10 via-rose-500/5 to-transparent p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] font-semibold tracking-wider text-rose-700 dark:text-rose-400 uppercase">
              Total Pengeluaran (Keluar)
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-8 w-36 animate-pulse rounded-lg bg-rose-200/50 dark:bg-rose-800/40" />
              ) : (
                <h3 className="text-2xl font-bold tracking-tight text-rose-700 dark:text-rose-300">
                  {formatRupiah(totalOut)}
                </h3>
              )}
            </div>
            <p className="mt-1 text-[11.5px] text-rose-600/80 dark:text-rose-400/80">
              Operasional, gaji, perlengkapan & utilitas
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-md shadow-rose-500/20">
            <ArrowUpRight className="h-6 w-6 stroke-[2.5]" />
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-rose-500/10 blur-xl pointer-events-none" />
      </div>

      {/* Arus Kas Bersih (Saldo) */}
      <div className={`relative overflow-hidden rounded-2xl border p-5 shadow-xs transition hover:shadow-md ${
        isNetPositive
          ? "border-blue-100 dark:border-blue-950/60 bg-linear-to-br from-blue-500/10 via-indigo-500/5 to-transparent"
          : "border-amber-100 dark:border-amber-950/60 bg-linear-to-br from-amber-500/10 via-orange-500/5 to-transparent"
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-[12px] font-semibold tracking-wider uppercase ${
              isNetPositive
                ? "text-blue-700 dark:text-blue-400"
                : "text-amber-700 dark:text-amber-400"
            }`}>
              Arus Kas Bersih (Surplus / Defisit)
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-8 w-36 animate-pulse rounded-lg bg-blue-200/50 dark:bg-blue-800/40" />
              ) : (
                <h3 className={`text-2xl font-bold tracking-tight ${
                  isNetPositive
                    ? "text-blue-700 dark:text-blue-300"
                    : "text-amber-700 dark:text-amber-300"
                }`}>
                  {netCash < 0 ? `- ${formatRupiah(Math.abs(netCash))}` : formatRupiah(netCash)}
                </h3>
              )}
            </div>
            <p className="mt-1 text-[11.5px] text-slate-500 dark:text-slate-400">
              {isNetPositive ? "Status kas bimbel dalam posisi surplus" : "Pengeluaran melebihi kas masuk"}
            </p>
          </div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md ${
            isNetPositive
              ? "bg-linear-to-tr from-blue-600 to-indigo-600 shadow-blue-500/20"
              : "bg-linear-to-tr from-amber-500 to-orange-500 shadow-amber-500/20"
          }`}>
            {isNetPositive ? <Wallet className="h-6 w-6 stroke-[2]" /> : <Scale className="h-6 w-6 stroke-[2]" />}
          </div>
        </div>
        <div className={`absolute -bottom-6 -right-6 h-24 w-24 rounded-full blur-xl pointer-events-none ${
          isNetPositive ? "bg-blue-500/10" : "bg-amber-500/10"
        }`} />
      </div>
    </div>
  );
}
