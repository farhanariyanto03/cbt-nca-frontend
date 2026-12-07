"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, Shield, KeyRound } from "lucide-react";
import type { Role } from "@/features/master-data/role/types/role.types";
import { checkHasPermission } from "@/hooks/useHasPermission";

// Helper render header dengan sort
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

export const getRoleColumns = (
  onEdit: (role: Role) => void,
  onDelete: (role: Role) => void,
  onViewPermissions?: (role: Role) => void
): ColumnDef<Role>[] => [
  {
    accessorKey: "name",
    header: ({ column }) =>
      renderSortableHeader("Nama Role", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      const iconBg = "bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400";

      return (
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full font-semibold text-sm ${iconBg}`}
          >
            <Shield className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm capitalize">
              {name}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    id: "permissions",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Hak Akses (Permissions)
      </span>
    ),
    cell: ({ row }) => {
      const role = row.original;
      const count =
        role.permission_names?.length ??
        role.permissions?.length ??
        0;

      return (
        <button
          type="button"
          onClick={() => onViewPermissions?.(role)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/80 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition cursor-pointer"
          title="Klik untuk melihat detail permissions"
        >
          <KeyRound className="h-3 w-3" />
          <span>{count} Hak Akses</span>
        </button>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const role = row.original;
      const canEdit = checkHasPermission("roles.update");
      const canDelete = checkHasPermission("roles.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(role)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(role)}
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
