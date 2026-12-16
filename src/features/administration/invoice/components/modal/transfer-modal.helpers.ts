// Fungsi helper untuk menghitung sisa tagihan, sisa kuota cicilan, dan nominal cicilan yang disarankan pada modal transfer.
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
