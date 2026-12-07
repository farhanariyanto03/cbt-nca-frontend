"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  Edit2,
  Trash2,
  Lock,
  Wallet,
  Building2,
} from "lucide-react";
import type { CashFlow } from "../../types/cash-flow.types";
import { getCategoryLabel } from "../../types/cash-flow.types";
import { formatRupiah } from "@/lib/format-price";
import { checkHasPermission } from "@/hooks/useHasPermission";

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

const formatTransactionDate = (dateStr: string) => {
  if (!dateStr) return { date: "-", time: "" };
  try {
    const cleanStr = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
    const d = new Date(cleanStr);
    if (isNaN(d.getTime())) return { date: dateStr, time: "" };

    const dateFormatted = d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    const timeFormatted = d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return { date: dateFormatted, time: `${timeFormatted} WIB` };
  } catch {
    return { date: dateStr, time: "" };
  }
};

export const getCashFlowColumns = (
  onView: (item: CashFlow) => void,
  onEdit: (item: CashFlow) => void,
  onDelete: (item: CashFlow) => void
): ColumnDef<CashFlow>[] => [
  {
    accessorKey: "transaction_date",
    header: ({ column }) =>
      renderSortableHeader("Tanggal Transaksi", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const { date, time } = formatTransactionDate(row.original.transaction_date);
      return (
        <div className="flex flex-col">
          <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
            {date}
          </span>
          {time && (
            <span className="text-[11px] text-slate-400 font-mono">
              {time}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "description",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Keterangan & Kategori
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      const isAutoFromPayment = Boolean(item.reference_id || item.reference_type);

      return (
        <div className="flex flex-col gap-1 max-w-[280px]">
          <span className="text-[13px] font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
            {item.description}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
              {getCategoryLabel(item.category)}
            </span>
            {isAutoFromPayment && (
              <span
                title="Transaksi ini tercatat otomatis dari pembayaran tagihan siswa dan terkunci dari pengubahan manual"
                className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300"
              >
                <Lock className="h-2.5 w-2.5" />
                Dari Tagihan
              </span>
            )}
          </div>
          {item.notes && (
            <span className="text-[11px] text-slate-400 line-clamp-1 italic">
              Catatan: {item.notes}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Jenis
      </span>
    ),
    cell: ({ row }) => {
      const isIncome = row.original.type === "in";
      return isIncome ? (
        <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
          <ArrowDownLeft className="h-3.5 w-3.5" />
          Pemasukan
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11.5px] font-semibold text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-400">
          <ArrowUpRight className="h-3.5 w-3.5" />
          Pengeluaran
        </span>
      );
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) =>
      renderSortableHeader("Nominal", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const item = row.original;
      const isIncome = item.type === "in";
      return (
        <div className="flex flex-col">
          <span
            className={`text-sm font-bold tracking-tight ${
              isIncome
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {isIncome ? "+" : "-"} {formatRupiah(item.amount)}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "bank_account",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Rekening / Kas
      </span>
    ),
    cell: ({ row }) => {
      const bank = row.original.bank_account;
      if (!bank) {
        return (
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Wallet className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs font-medium">Kas Tunai (Tunai)</span>
          </div>
        );
      }
      return (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-blue-500" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {bank.bank_name}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {bank.account_number} ({bank.account_holder_name})
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "creator",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Dicatat Oleh
      </span>
    ),
    cell: ({ row }) => {
      const creatorName = row.original.creator?.name || "Sistem";
      return (
        <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          {creatorName}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const item = row.original;
      const isLocked = Boolean(item.reference_id || item.reference_type);

      const canShow =
        checkHasPermission("cash-flows.show")
      const canEdit = checkHasPermission("cash-flows.update");
      const canDelete = checkHasPermission("cash-flows.delete");

      return (
        <div className="flex justify-end items-center gap-1">
          {/* Detail View (Modal) */}
          {canShow && (
            <button
              onClick={() => onView(item)}
              title="Lihat Detail Transaksi"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}

          {/* Edit (if not locked) */}
          {canEdit && (
            isLocked ? (
              <span
                title="Terkunci: Transaksi otomatis dari pembayaran tagihan tidak dapat diubah manual"
                className="p-1.5 text-slate-300 dark:text-slate-600 cursor-not-allowed"
              >
                <Lock className="h-4 w-4" />
              </span>
            ) : (
              <button
                onClick={() => onEdit(item)}
                title="Edit Transaksi Kas"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <Edit2 className="h-4 w-4" />
              </button>
            )
          )}

          {/* Delete (if not locked) */}
          {canDelete && (
            isLocked ? null : (
              <button
                onClick={() => onDelete(item)}
                title="Hapus Transaksi Kas"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )
          )}
        </div>
      );
    },
    enableSorting: false,
  },
];
