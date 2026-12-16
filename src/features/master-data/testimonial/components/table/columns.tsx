"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Edit2, Trash2, MessageSquareQuote, Star } from "lucide-react";
import type { Testimonial } from "../../types/testimonial.type";
import { checkHasPermission } from "@/hooks/useHasPermission";

export const getTestimonialColumns = (
  onEdit: (testimonial: Testimonial) => void,
  onDelete: (testimonial: Testimonial) => void
): ColumnDef<Testimonial>[] => [
  {
    accessorKey: "name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Pemberi Testimoni
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex items-center gap-3">
          {item.avatar ? (
            <img
              src={item.avatar}
              alt={item.name}
              className="h-10 w-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-100 dark:border-indigo-900/50">
              <MessageSquareQuote className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate max-w-[220px]">
              {item.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
              {item.role_label || "-"}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "rating",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Rating
      </span>
    ),
    cell: ({ row }) => {
      const rating = row.original.rating || 5;
      return (
        <div className="flex items-center gap-1" title={`${rating} dari 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-3.5 w-3.5 ${
                star <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300 dark:text-slate-700"
              }`}
            />
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "content",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Testimoni
      </span>
    ),
    cell: ({ row }) => {
      const content = row.original.content;
      return (
        <span className="text-xs text-slate-600 dark:text-slate-300 max-w-[300px] truncate block">
          {content}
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
      const canEdit = checkHasPermission("testimonials.update");
      const canDelete = checkHasPermission("testimonials.delete");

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
