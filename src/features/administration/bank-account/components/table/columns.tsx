"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, Building2, Wallet } from "lucide-react";
import type { BankAccount } from "../../types/bank-account.types";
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

export const getBankAccountColumns = (
  onEdit: (account: BankAccount) => void,
  onDelete: (account: BankAccount) => void
): ColumnDef<BankAccount>[] => [
  {
    accessorKey: "bank_name",
    header: ({ column }) =>
      renderSortableHeader("Nama Bank", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const account = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              {account.bank_name}
            </span>
            {account.notes && (
              <span className="text-[11px] text-slate-400 max-w-[240px] truncate">
                {account.notes}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Tipe
      </span>
    ),
    cell: ({ row }) => {
      const type = row.original.type ?? "transfer";
      const isCash = type === "cash";
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
            isCash
              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800"
              : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800"
          }`}
        >
          {isCash ? (
            <>
              <Wallet className="h-3 w-3" />
              Kas Tunai
            </>
          ) : (
            <>
              <Building2 className="h-3 w-3" />
              Transfer
            </>
          )}
        </span>
      );
    },
  },
  {
    accessorKey: "account_number",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Nomor Rekening
      </span>
    ),
    cell: ({ row }) => {
      const account = row.original;
      if (!account.account_number) {
        return (
          <span className="text-xs text-slate-400 italic">
            Tanpa Rekening (Kas Tunai)
          </span>
        );
      }
      return (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold tracking-wider text-slate-800 dark:text-slate-200">
            {account.account_number}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "account_holder_name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Atas Nama
      </span>
    ),
    cell: ({ row }) => {
      const account = row.original;
      return (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {account.account_holder_name}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "bimbel",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Bimbel
      </span>
    ),
    cell: ({ row }) => {
      const bimbelName = row.original.bimbel?.name;
      if (!bimbelName) {
        return <span className="text-xs text-slate-400 italic">-</span>;
      }
      return (
        <span className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          {bimbelName}
        </span>
      );
    },
  },
  {
    accessorKey: "is_active",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Status
      </span>
    ),
    cell: ({ row }) => {
      const isActive = row.original.is_active;
      return (
        <span
          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
            isActive
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
              : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800"
          }`}
        >
          {isActive ? "Aktif" : "Non-aktif"}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const account = row.original;
      const canEdit = checkHasPermission("bank-accounts.update");
      const canDelete = checkHasPermission("bank-accounts.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(account)}
              title="Edit Akun Bank"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(account)}
              title="Hapus Akun Bank"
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
