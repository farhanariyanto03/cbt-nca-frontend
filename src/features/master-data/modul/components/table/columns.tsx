"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, BookOpen, User } from "lucide-react";
import type { Modul } from "../../types/modul.type";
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

export const getModulColumns = (
  onEdit: (modul: Modul) => void,
  onDelete: (modul: Modul) => void
): ColumnDef<Modul>[] => [
  {
    accessorKey: "name",
    header: ({ column }) =>
      renderSortableHeader("Nama Modul", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const modul = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm shrink-0">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
              {modul.name}
            </span>
            {modul.description && (
              <span className="text-[11px] text-slate-400 max-w-[300px] truncate">
                {modul.description}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "program",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Program
      </span>
    ),
    cell: ({ row }) => {
      const programName = row.original.program?.name;
      if (!programName) {
        return <span className="text-xs text-slate-400 italic">-</span>;
      }
      return (
        <span className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
          {programName}
        </span>
      );
    },
  },
  {
    accessorKey: "profiles",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Pengajat
      </span>
    ),
    cell: ({ row }) => {
      const profiles = row.original.tentors || row.original.teachers || row.original.profiles || [];
      if (profiles.length === 0) {
        return <span className="text-xs text-slate-400 italic">-</span>;
      }
      return (
        <div className="flex flex-wrap gap-1 max-w-[240px]">
          {profiles.map((profile) => (
            <span
              key={profile.id}
              className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 px-2 py-0.5 text-[11px] font-medium"
            >
              <User className="h-3 w-3 text-blue-500" />
              <span>{profile.name}</span>
            </span>
          ))}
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
      const modul = row.original;
      const canEdit = checkHasPermission("moduls.update");
      const canDelete = checkHasPermission("moduls.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(modul)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(modul)}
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
