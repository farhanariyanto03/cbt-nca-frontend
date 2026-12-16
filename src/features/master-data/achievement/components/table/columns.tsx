"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Edit2, Trash2, Trophy, MapPin, Calendar } from "lucide-react";
import type { Achievement } from "../../types/achievement.type";
import { checkHasPermission } from "@/hooks/useHasPermission";

export const getAchievementColumns = (
  onEdit: (achievement: Achievement) => void,
  onDelete: (achievement: Achievement) => void
): ColumnDef<Achievement>[] => [
  {
    accessorKey: "name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Prestasi
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex items-center gap-3">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="h-10 w-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0 border border-amber-100 dark:border-amber-900/50">
              <Trophy className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate max-w-[260px]">
              {item.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
              {item.name}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "location",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Lokasi & Tanggal
      </span>
    ),
    cell: ({ row }) => {
      const { location, achievement_date } = row.original;
      if (!location && !achievement_date) {
        return <span className="text-xs text-slate-400 italic">-</span>;
      }
      return (
        <div className="flex flex-col gap-0.5 text-xs text-slate-600 dark:text-slate-300">
          {location && (
            <span className="inline-flex items-center gap-1 truncate max-w-[220px]">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {location}
            </span>
          )}
          {achievement_date && (
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              {achievement_date}
            </span>
          )}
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
      const isActive = status === "active";
      const badgeClass = isActive
        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
        : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";

      return (
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`}
        >
          {isActive ? "Aktif" : "Nonaktif"}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const item = row.original;
      const canEdit = checkHasPermission("achievements.update");
      const canDelete = checkHasPermission("achievements.delete");

      if (!canEdit && !canDelete) return null;

      return (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit(item)}
              title="Edit"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              title="Hapus"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      );
    },
  },
];
