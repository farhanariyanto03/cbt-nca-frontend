"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Edit2,
  Trash2,
  Eye,
  ArrowUpDown,
  Building2,
  Mail,
  Phone,
  MapPin,
  Users,
  GraduationCap,
  Calendar,
} from "lucide-react";
import type { Bimbel } from "../../types/bimbel.types";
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

export const getBimbelColumns = (
  onView: (bimbel: Bimbel) => void,
  onEdit: (bimbel: Bimbel) => void,
  onDelete: (bimbel: Bimbel) => void
): ColumnDef<Bimbel>[] => [
  {
    accessorKey: "name",
    header: ({ column }) =>
      renderSortableHeader("Nama Bimbel", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const bimbel = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm shrink-0 overflow-hidden border border-blue-200/50 dark:border-blue-900/50">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col min-w-0 max-w-[240px]">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate">
              {bimbel.name}
            </span>
            <span className="text-[11px] text-slate-400 font-mono truncate">
              /{bimbel.slug}
            </span>
            {bimbel.email && (
              <span className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 truncate font-medium mt-0.5">
                <Mail className="h-3 w-3 shrink-0" />
                {bimbel.email}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "phone",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Kontak & Lokasi
      </span>
    ),
    cell: ({ row }) => {
      const bimbel = row.original;
      return (
        <div className="flex flex-col gap-1 max-w-[200px]">
          {bimbel.phone ? (
            <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 font-mono">
              <Phone className="h-3 w-3 text-slate-400 shrink-0" />
              {bimbel.phone}
            </span>
          ) : (
            <span className="text-xs text-slate-400 italic">No phone</span>
          )}
          {bimbel.address ? (
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate" title={bimbel.address}>
              <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
              {bimbel.address}
            </span>
          ) : null}
        </div>
      );
    },
  },
  {
    accessorKey: "quotas",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Kapasitas & Kuota
      </span>
    ),
    cell: ({ row }) => {
      const bimbel = row.original;
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
            <Users className="h-3.5 w-3.5 text-blue-500" />
            <span>
              Siswa: <strong>{bimbel.students_count ?? 0}</strong> / {bimbel.max_students}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
            <span>
              Tentor: <strong>{bimbel.tentors_count ?? bimbel.teachers_count ?? 0}</strong> / {bimbel.max_tentors ?? bimbel.max_teachers}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "subscription_price",
    header: ({ column }) =>
      renderSortableHeader("Biaya Langganan", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const price = row.original.subscription_price ?? 0;
      return (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(price)}
          </span>
          <span className="text-[10.5px] text-slate-400">/ periode</span>
        </div>
      );
    },
  },
  {
    accessorKey: "subscription_expires_at",
    header: ({ column }) =>
      renderSortableHeader("Masa Berlaku", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const exp = row.original.subscription_expires_at;
      if (!exp) {
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            Selamanya
          </span>
        );
      }

      const isExpired = new Date(exp) < new Date();
      return (
        <div className="flex flex-col gap-0.5 font-mono text-xs">
          <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {exp}
          </span>
          {isExpired ? (
            <span className="text-[10px] text-rose-500 font-semibold">
              Kedaluwarsa
            </span>
          ) : (
            <span className="text-[10px] text-emerald-600 font-medium">
              Aktif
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
    cell: ({ getValue }) => {
      const status = (getValue<string>() || "active").toLowerCase();
      let badgeClass = "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300";
      let dotClass = "bg-slate-400";
      let label = status;

      if (status === "active") {
        badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800";
        dotClass = "bg-emerald-500";
        label = "Aktif";
      } else if (status === "suspended") {
        badgeClass = "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800";
        dotClass = "bg-amber-500";
        label = "Suspended";
      } else if (status === "inactive") {
        badgeClass = "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800";
        dotClass = "bg-rose-500";
        label = "Nonaktif";
      }

      return (
        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${badgeClass}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
          {label}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const bimbel = row.original;
      const canEdit = checkHasPermission("bimbels.update");
      const canDelete = checkHasPermission("bimbels.delete");

      return (
        <div className="flex justify-end items-center gap-1">
          <button
            onClick={() => onView(bimbel)}
            title="Lihat Detail"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </button>
          {canEdit && (
            <button
              onClick={() => onEdit(bimbel)}
              title="Edit"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            >
              <Edit2 className="h-4 w-4" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(bimbel)}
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
