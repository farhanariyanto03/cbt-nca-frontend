import { User } from "lucide-react";
import { formatRupiah } from "@/lib/format-price";
import type { Invoice } from "../../types/invoice.types";

export function getInvoiceInstallmentInfo(inv: Invoice) {
  const remaining = Number(inv.remaining_amount ?? inv.total_amount ?? 0);
  const installmentCount = Number(inv.installment_count ?? 0);
  const usedInstallments =
    installmentCount > 1
      ? Array.isArray(inv.payments) && inv.payments.length > 0
        ? inv.payments.filter((p) => p.status === "approved" || p.status === "pending").length
        : Number(inv.paid_amount ?? 0) > 0
          ? 1
          : 0
      : 0;
  const remainingInstallments =
    installmentCount > 1 ? Math.max(1, installmentCount - usedInstallments) : 1;
  const suggested =
    installmentCount > 1 && remainingInstallments > 1
      ? Math.ceil(remaining / remainingInstallments)
      : remaining;

  return { remaining, installmentCount, remainingInstallments, suggested };
}

interface TransferInvoiceSummaryProps {
  invoices: Invoice[];
  isBatch: boolean;
  totalAmount: number;
  uniqueStudentNames: string[];
  itemAmounts: Record<string, number>;
  onUpdateBatchItemAmount: (invoiceId: string, nextVal: number) => void;
}

export function TransferInvoiceSummary({
  invoices,
  isBatch,
  totalAmount,
  uniqueStudentNames,
  itemAmounts,
  onUpdateBatchItemAmount,
}: TransferInvoiceSummaryProps) {
  const primaryInvoice = invoices[0];
  const studentName = uniqueStudentNames.length === 1 ? uniqueStudentNames[0] : "";
  const hasBatchInstallment =
    isBatch &&
    invoices.some((inv) => {
      const info = getInvoiceInstallmentInfo(inv);
      return info.installmentCount > 1 && info.remainingInstallments > 1;
    });

  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1 w-full sm:w-auto">
          {isBatch ? (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center rounded-lg bg-blue-600 text-white px-2.5 py-0.5 text-xs font-bold">
                {invoices.length} Tagihan Dipilih
              </span>
              {uniqueStudentNames.length > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                  <User className="h-3.5 w-3.5" />
                  {uniqueStudentNames.join(", ")}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                {primaryInvoice.invoice_number}
              </span>
              {studentName && (
                <>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                    <User className="h-3.5 w-3.5" />
                    {studentName}
                  </span>
                </>
              )}
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {primaryInvoice.title}
              </span>
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pastikan mentransfer sesuai nominal yang tertera agar verifikasi berjalan cepat.
            {!isBatch && primaryInvoice.installment_count ? (
              <span className="ml-1 font-semibold text-blue-700 dark:text-blue-300">
                (Maksimal {primaryInvoice.installment_count}x cicilan)
              </span>
            ) : null}
          </p>
        </div>
        <div className="text-center sm:text-right shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block mb-0.5">
            {!isBatch && Number(primaryInvoice.paid_amount ?? 0) > 0
              ? "Sisa Harus Ditransfer"
              : "Total Harus Ditransfer"}
          </span>
          <span className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-400">
            {formatRupiah(totalAmount)}
          </span>
          {!isBatch && Number(primaryInvoice.paid_amount ?? 0) > 0 && (
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Sudah dibayar {formatRupiah(primaryInvoice.paid_amount ?? 0)} dari{" "}
              {formatRupiah(primaryInvoice.total_amount)}
            </span>
          )}
        </div>
      </div>

      {isBatch && (
        <div className="space-y-2">
          {hasBatchInstallment && (
            <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300 bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800/60 rounded-xl px-3 py-2">
              Tagihan bertanda cicilan bisa dibayar bertahap (<strong>Cicilan</strong>) atau langsung penuh (<strong>Lunas</strong>). Klik pilihan di bawah sebelum transfer.
            </p>
          )}
          <div className="max-h-48 overflow-y-auto rounded-xl border border-blue-100 dark:border-blue-900/40 bg-white/80 dark:bg-slate-900/70 divide-y divide-slate-100 dark:divide-slate-800">
            {invoices.map((inv) => {
              const info = getInvoiceInstallmentInfo(inv);
              const currentAmt = Number(itemAmounts[inv.id] ?? info.suggested);
              const canInstallment = info.installmentCount > 1 && info.remainingInstallments > 1;
              return (
                <div
                  key={inv.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                      {inv.invoice_number}
                    </span>
                    {inv.profile?.name && (
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        • {inv.profile.name}
                      </span>
                    )}
                    {inv.billing_period && (
                      <span className="text-[10px] rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-500 dark:text-slate-400 shrink-0">
                        {inv.billing_period}
                      </span>
                    )}
                    {canInstallment && (
                      <span className="text-[10px] rounded bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                        Bisa dicicil {info.installmentCount}x
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                    {canInstallment && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateBatchItemAmount(inv.id, info.suggested)}
                          className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold border transition cursor-pointer ${
                            currentAmt === info.suggested
                              ? "border-sky-600 bg-sky-600 text-white shadow-2xs"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {currentAmt === info.suggested ? "✓ " : ""}Cicilan {formatRupiah(info.suggested)}
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateBatchItemAmount(inv.id, info.remaining)}
                          className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold border transition cursor-pointer ${
                            currentAmt === info.remaining
                              ? "border-blue-600 bg-blue-600 text-white shadow-2xs"
                              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {currentAmt === info.remaining ? "✓ " : ""}Lunas {formatRupiah(info.remaining)}
                        </button>
                      </div>
                    )}
                    <span className="font-bold text-slate-800 dark:text-slate-100 shrink-0">
                      {formatRupiah(currentAmt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
