"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, BookOpen, FolderKanban } from "lucide-react";
import { formatRupiah } from "@/lib/format-price";
import type { Program } from "../../types/program.type";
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

export const getProgramColumns = (
  onEdit: (program: Program) => void,
  onDelete: (program: Program) => void
): ColumnDef<Program>[] => [
  {
    accessorKey: "name",
    header: ({ column }) =>
      renderSortableHeader("Nama Program", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const program = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm shrink-0">
            <FolderKanban className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
              {program.name}
            </span>
            {program.description && (
              <span className="text-[11px] text-slate-400 max-w-[250px] truncate">
                {program.description}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "learning_category",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Kategori Program
      </span>
    ),
    cell: ({ row }) => {
      const categoryName = row.original.learning_category?.name;
      if (!categoryName) {
        return <span className="text-xs text-slate-400 italic">-</span>;
      }
      return (
        <span className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          {categoryName}
        </span>
      );
    },
  },
  {
    accessorKey: "price",
    header: ({ column }) =>
      renderSortableHeader("Harga", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const price = row.getValue("price") as number;
      const dailyPrice = row.original.daily_price;
      const weeklyPrice = row.original.weekly_price;

      return (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
            {formatRupiah(price)}
            <span className="text-[10px] font-sans font-normal text-slate-400">/bln</span>
          </span>
          {dailyPrice != null && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {formatRupiah(dailyPrice)}
              <span className="text-[10px] font-sans">/hr</span>
            </span>
          )}
          {weeklyPrice != null && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {formatRupiah(weeklyPrice)}
              <span className="text-[10px] font-sans">/mgg</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "moduls",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Modul
      </span>
    ),
    cell: ({ row }) => {
      const modulsCount = row.original.moduls_count ?? row.original.moduls?.length ?? 0;
      return (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-350">
          <BookOpen className="h-3.5 w-3.5 text-slate-400" />
          <span>{modulsCount} Modul</span>
        </div>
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
    cell: ({ row }) => {
      const status = row.original.status || "active";
      const isActive = status.toLowerCase() === "active";
      const badgeClass = isActive
        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
        : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";

      return (
        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`}>
          {status}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const program = row.original;
      const canEdit = checkHasPermission("programs.update");
      const canDelete = checkHasPermission("programs.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(program)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(program)}
              title="Hapus"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 transition cursor-pointer"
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
