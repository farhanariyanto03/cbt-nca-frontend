import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";
import { useHasPermission } from "@/hooks/useHasPermission";
import { formatRupiah } from "@/lib/format-price";

interface PendingPaymentsAlertCardProps {
  count?: number;
  totalAmount?: number;
}

export const PendingPaymentsAlertCard: React.FC<
  PendingPaymentsAlertCardProps
> = ({ count = 0, totalAmount = 0 }) => {
  const { hasPermission } = useHasPermission();

  if (!hasPermission("invoices.menu") || count <= 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 sm:p-5 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/25">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
            <Clock className="h-5 w-5 animate-pulse" />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Pembayaran Menunggu Konfirmasi
              </h3>
              <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                {count} Invoice
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Terdapat{" "}
              <strong className="font-semibold text-slate-900 dark:text-white">
                {count} invoice
              </strong>{" "}
              dengan total{" "}
              <strong className="font-bold text-slate-900 dark:text-white">
                {formatRupiah(totalAmount)}
              </strong>{" "}
              yang menunggu verifikasi Anda.
            </p>
          </div>
        </div>

        <Link
          to="/administrasi/invoices"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors shrink-0"
        >
          <span>Verifikasi Pembayaran</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
