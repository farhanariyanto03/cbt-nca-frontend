"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, Layers3 } from "lucide-react";
import type { LearningCategorie } from "../../types/learning-categorie.type";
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

export const getLearningCategorieColumns = (
  onEdit: (category: LearningCategorie) => void,
  onDelete: (category: LearningCategorie) => void
): ColumnDef<LearningCategorie>[] => [
  {
    accessorKey: "name",
    header: ({ column }) =>
      renderSortableHeader("Nama Program", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm">
            <Layers3 className="h-4 w-4" />
          </div>
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
            {name}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "description",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Deskripsi
      </span>
    ),
    cell: ({ row }) => {
      const description = row.getValue("description") as string;
      if (!description) {
        return <span className="text-xs text-slate-400 italic">Tidak ada deskripsi</span>;
      }
      return (
        <span className="text-xs text-slate-600 dark:text-slate-350 max-w-[300px] truncate block">
          {description}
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
      const category = row.original;
      const canEdit = checkHasPermission("learning-categories.update");
      const canDelete = checkHasPermission("learning-categories.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(category)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(category)}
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
