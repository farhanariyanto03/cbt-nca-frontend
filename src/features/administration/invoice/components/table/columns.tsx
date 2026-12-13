"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  Eye,
  Trash2,
  FileCheck2,
  Banknote,
  CreditCard,
  Receipt,
  Pen,
} from "lucide-react";
import type { Invoice, InvoiceStatus } from "../../types/invoice.types";
import { checkHasPermission } from "@/hooks/useHasPermission";
import { formatRupiah } from "@/lib/format-price";
import { formatDate } from "@/lib/format-date";
import { InvoiceStatusBadge } from "@/components/ui/status-badge";

export const getStatusBadge = (status: InvoiceStatus) => (
  <InvoiceStatusBadge status={status} />
);

const renderSortableHeader = (label: string, onClick: () => void) => (
  <Button
    variant="ghost"
    size="sm"
    className="-ml-2 h-8 gap-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 hover:bg-transparent hover:text-slate-700 cursor-pointer"
    onClick={onClick}
  >
    {label}
    <ArrowUpDown className="h-3 w-3 opacity-60" />
  </Button>
);

export const getInvoiceColumns = (
  onView: (invoice: Invoice) => void,
  onVerify: (invoice: Invoice) => void,
  onRecordCash: (invoice: Invoice) => void,
  onDelete: (invoice: Invoice) => void,
  onEdit?: (invoice: Invoice) => void,
  onRecordTransfer?: (invoice: Invoice) => void
): ColumnDef<Invoice>[] => [
  {
    accessorKey: "invoice_number",
    header: ({ column }) =>
      renderSortableHeader("No. Invoice", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const inv = row.original;
      return (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <Receipt className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
              {inv.invoice_number}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <span className="text-[11px] text-slate-400">
                {inv.billing_period || "Tagihan"}
              </span>
              {(inv.period_months ?? 1) > 1 && (
                <span className="inline-flex items-center rounded bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                  {inv.period_months} Bln
                </span>
              )}
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "profile",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Siswa
      </span>
    ),
    cell: ({ row }) => {
      const studentName = row.original.profile?.name || row.original.student?.name || "Siswa";
      const programName = row.original.program?.name;
      return (
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {studentName}
          </span>
          {programName && (
            <span className="text-[11px] text-slate-400">
              {programName}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "title",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Keterangan
      </span>
    ),
    cell: ({ row }) => {
      const inv = row.original;
      return (
        <div className="flex flex-col max-w-[220px] gap-0.5">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
            {inv.title}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {inv.installment_count && (
              <span className="inline-flex items-center rounded bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                Maks. {inv.installment_count}x cicil
              </span>
            )}
            {inv.latest_payment?.batch_code && (
              <span className="inline-flex items-center rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                Batch
              </span>
            )}
            {inv.notes && (
              <span className="text-[11px] text-slate-400 truncate">
                {inv.notes}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "total_amount",
    header: ({ column }) =>
      renderSortableHeader("Total Tagihan", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const inv = row.original;
      const paid = Number(inv.paid_amount ?? 0);
      const remaining = inv.remaining_amount ?? Math.max(0, inv.total_amount - paid);
      return (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {formatRupiah(inv.total_amount)}
          </span>
          {paid > 0 && inv.status !== "paid" && (
            <span className="text-[10.5px] text-sky-600 dark:text-sky-400 font-semibold">
              Sisa {formatRupiah(remaining)}
            </span>
          )}
          {inv.discount > 0 && (
            <span className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-medium">
              Diskon {formatRupiah(inv.discount)}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "due_date",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Jatuh Tempo
      </span>
    ),
    cell: ({ row }) => {
      const inv = row.original;
      return (
        <span className="text-xs text-slate-600 dark:text-slate-400 font-medium whitespace-nowrap">
          {formatDate(inv.due_date)}
        </span>
      );
    },
  },
  {
    accessorKey: "status",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Status
      </span>
    ),
    cell: ({ row }) => getStatusBadge(row.original.status),
  },
  {
    id: "payment",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Pembayaran
      </span>
    ),
    cell: ({ row }) => {
      const inv = row.original;
      const canVerify = checkHasPermission("payments.verify");
      const canPayCash = checkHasPermission("payments.create");
      const canPay = inv.status === "unpaid" || inv.status === "partial" || inv.status === "overdue";

      if (inv.status === "pending" && canVerify) {
        return (
          <button
            onClick={() => onVerify(inv)}
            title="Verifikasi Bukti Pembayaran"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2.5 py-1 text-xs font-semibold hover:bg-amber-100 transition cursor-pointer shadow-2xs"
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Verifikasi</span>
          </button>
        );
      }

      if (!canPay || !canPayCash) {
        return <span className="text-xs text-slate-300 dark:text-slate-600">-</span>;
      }

      return (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onRecordCash(inv)}
            title="Catat Pembayaran Tunai (Cash)"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 py-1 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
          >
            <Banknote className="h-3.5 w-3.5" />
            <span>Bayar Cash</span>
          </button>

          {onRecordTransfer && (
            <button
              onClick={() => onRecordTransfer(inv)}
              title="Catat Pembayaran Transfer Bank"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 px-2 py-1 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>Bayar Transfer</span>
            </button>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    id: "actions",
    header: () => (
      <div className="text-right text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Aksi
      </div>
    ),
    cell: ({ row }) => {
      const inv = row.original;
      const canUpdate = checkHasPermission("invoices.update");
      const canDelete = checkHasPermission("invoices.delete");
      const isLocked = ["paid", "approved", "partial", "pending"].includes(inv.status);

      return (
        <div className="flex items-center justify-end gap-1">
          {/* Detail Invoice */}
          <button
            onClick={() => onView(inv)}
            title="Lihat Detail Invoice"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Edit Invoice */}
          {canUpdate && onEdit && !isLocked && (
            <button
              onClick={() => onEdit(inv)}
              title="Ubah Data Tagihan"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition cursor-pointer"
            >
              <Pen className="h-4 w-4" />
            </button>
          )}

          {/* Hapus Invoice */}
          {canDelete && !isLocked && (
            <button
              onClick={() => onDelete(inv)}
              title="Hapus Invoice"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
];
