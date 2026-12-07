"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowUpDown, UserIcon, Mail, Shield, UserCheck } from "lucide-react";
import type { User } from "@/features/master-data/user/types/user.types";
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

export const getUserColumns = (
  onEdit: (user: User) => void,
  onDelete: (user: User) => void
): ColumnDef<User>[] => [
  {
    accessorKey: "email",
    header: ({ column }) =>
      renderSortableHeader("Email / Pengguna", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      const profileName = row.original.profile?.name;

      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm">
            <UserIcon className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {email}
            </span>
            {profileName && (
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <UserCheck className="h-3 w-3 text-slate-400" />
                {profileName}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "profile",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Profile Terhubung
      </span>
    ),
    cell: ({ row }) => {
      const profile = row.original.profile;
      if (!profile) {
        return <span className="text-xs text-slate-400 italic">Belum terhubung</span>;
      }

      const type = (profile.user_type || "").toLowerCase();
      let typeBadge = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
      if (type === "student") {
        typeBadge = "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800";
      } else if (type === "tentor") {
        typeBadge = "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800";
      } else if (type === "admin") {
        typeBadge = "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-400 dark:border-purple-800";
      }

      return (
        <div className="flex flex-col gap-1 items-start">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{profile.name}</span>
          <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${typeBadge}`}>
            {profile.user_type}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "role",
    header: ({ column }) =>
      renderSortableHeader("Role Hak Akses", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const roleName = row.original.role?.name || row.original.role_id;
      const lowerRole = String(roleName).toLowerCase();

      let badgeClass = "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
      if (lowerRole === "admin" || lowerRole === "1") {
        badgeClass = "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-400 dark:border-purple-800";
      } else if (lowerRole === "tentor" || lowerRole === "2") {
        badgeClass = "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800";
      } else if (lowerRole === "student" || lowerRole === "3") {
        badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800";
      }

      return (
        <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${badgeClass}`}>
          <Shield className="h-3.5 w-3.5" />
          {roleName}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const user = row.original;
      const canEdit = checkHasPermission("users.update");
      const canDelete = checkHasPermission("users.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              onClick={() => onEdit(user)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(user)}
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
