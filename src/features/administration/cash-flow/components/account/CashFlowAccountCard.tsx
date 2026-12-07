import { Building2, Wallet, ArrowRight, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatRupiah } from "@/lib/format-price";
import type { CashFlowAccountSummaryItem } from "../../types/cash-flow.types";

interface CashFlowAccountCardProps {
  account: CashFlowAccountSummaryItem;
  isCash?: boolean;
  onOpenLedger: (accountId: string) => void;
}

export function CashFlowAccountCard({
  account,
  isCash: isCashProp = false,
  onOpenLedger,
}: CashFlowAccountCardProps) {
  const isCash = isCashProp || account.type === "cash" || account.id === "cash";
  const isBalancePositive = account.balance >= 0;

  return (
    <div
      onClick={() => onOpenLedger(account.id)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-lg cursor-pointer"
    >
      <div>
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                isCash
                  ? "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60"
                  : "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60"
              }`}
            >
              {isCash ? (
                <Wallet className="h-5 w-5" />
              ) : (
                <Building2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {account.bank_name}
                </h3>
                {account.is_active !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold border ${
                      account.is_active
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                        : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {account.is_active ? "Aktif" : "Non-aktif"}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {account.account_holder_name}
              </p>
            </div>
          </div>
        </div>

        {/* Account Number */}
        <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {isCash ? "Jenis Kas" : "Nomor Rekening"}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              {account.transactions_count} transaksi
            </span>
          </div>
          <p className="mt-0.5 font-mono text-sm font-bold tracking-wide text-slate-900 dark:text-slate-100">
            {account.account_number || (isCash ? "Kas Tunai" : "-")}
          </p>
        </div>

        {/* Financial Flow Snapshot */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-emerald-100 dark:border-emerald-950/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-2.5">
            <span className="flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowDownLeft className="h-3 w-3" />
              Kas Masuk
            </span>
            <p className="mt-1 font-bold text-emerald-700 dark:text-emerald-300 text-[12.5px]">
              {formatRupiah(account.total_in)}
            </p>
          </div>

          <div className="rounded-xl border border-rose-100 dark:border-rose-950/60 bg-rose-50/40 dark:bg-rose-950/20 p-2.5">
            <span className="flex items-center gap-1 text-[10.5px] font-semibold text-rose-600 dark:text-rose-400">
              <ArrowUpRight className="h-3 w-3" />
              Kas Keluar
            </span>
            <p className="mt-1 font-bold text-rose-700 dark:text-rose-300 text-[12.5px]">
              {formatRupiah(account.total_out)}
            </p>
          </div>
        </div>
      </div>

      {/* Saldo & Action Button */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
            Saldo Buku Kas
          </span>
          <p
            className={`text-base font-extrabold tracking-tight ${
              isBalancePositive
                ? "text-slate-900 dark:text-slate-100"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {formatRupiah(account.balance)}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLedger(account.id);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition group-hover:bg-blue-600 group-hover:text-white cursor-pointer"
        >
          <span>Buku Kas</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
