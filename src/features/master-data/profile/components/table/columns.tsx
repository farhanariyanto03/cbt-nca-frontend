"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Edit2,
  Trash2,
  ArrowUpDown,
  User,
  Phone,
  MapPin,
  GraduationCap,
  Mail,
  BookOpen,
} from "lucide-react";
import type { Profile } from "@/features/master-data/profile/types/profile.types";
import { StatusBadge } from "@/components/ui/status-badge";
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

export const getProfileColumns = (
  onEdit: (profile: Profile) => void,
  onDelete: (profile: Profile) => void
): ColumnDef<Profile>[] => [
    {
      accessorKey: "name",
      header: ({ column }) =>
        renderSortableHeader("Nama & Akun", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ row }) => {
        const name = row.getValue("name") as string;
        const userEmail = row.original.user?.email;
        const address = row.original.address;

        return (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 font-semibold text-sm shrink-0">
              <User className="h-4 w-4" />
            </div>
            <div className="flex flex-col min-w-0 max-w-[220px]">
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm truncate">
                {name}
              </span>
              {userEmail ? (
                <span className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 truncate font-medium">
                  <Mail className="h-3 w-3 shrink-0" />
                  {userEmail}
                </span>
              ) : null}
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                {address || "-"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "user_type",
      header: ({ column }) =>
        renderSortableHeader("Role", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ row }) => {
        const type = (
          row.original.role?.name ||
          row.original.user_type ||
          ""
        ).toLowerCase();
        let badgeClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

        if (type === "student") {
          badgeClass =
            "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800";
        } else if (type === "parent") {
          badgeClass =
            "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800";
        } else if (type === "tentor") {
          badgeClass =
            "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800";
        } else if (type === "owner") {
          badgeClass =
            "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800";
        }

        const label =
          type === "student"
            ? "Student"
            : type === "parent"
              ? "Orang Tua / Wali"
              : type === "tentor"
                ? "Tentor"
                : type === "owner"
                  ? "Owner"
                  : type === "admin"
                    ? "Admin"
                    : type;

        return (
          <div className="flex flex-col gap-1 items-start">
            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${badgeClass}`}
            >
              {label}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "programs",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Program Belajar
        </span>
      ),
      cell: ({ row }) => {
        const profile = row.original;
        if (profile.user_type !== "student") {
          return <span className="text-xs text-slate-400">-</span>;
        }

        const programs = profile.programs;
        if (!programs || programs.length === 0) {
          return (
            <span className="text-xs text-slate-400 italic">
              Belum ada program
            </span>
          );
        }

        const enrollmentMap = new Map(
          (profile.program_enrollments ?? []).map((pe) => [pe.program_id, pe])
        );
        const cycleLabelMap: Record<string, string> = {
          daily: "Harian",
          weekly: "Mingguan",
          monthly: "Bulanan",
          custom: "Custom",
        };

        return (
          <div className="flex flex-col gap-1 max-w-[240px]">
            {programs.slice(0, 2).map((prog) => {
              const enrollment = enrollmentMap.get(prog.id);
              const cycle = enrollment?.billing_cycle;
              return (
                <span
                  key={prog.id}
                  className="inline-flex items-center justify-between gap-1.5 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 border border-blue-200/70 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/60 truncate"
                  title={prog.name}
                >
                  <span className="inline-flex items-center gap-1 min-w-0 truncate">
                    <BookOpen className="h-3 w-3 shrink-0 text-blue-500" />
                    <span className="truncate">{prog.name}</span>
                  </span>
                  {cycle && (
                    <span className="shrink-0 rounded bg-white/80 dark:bg-slate-900/80 px-1 py-0.2 text-[9.5px] font-semibold text-blue-600 dark:text-blue-300">
                      {cycleLabelMap[cycle] || cycle}
                    </span>
                  )}
                </span>
              );
            })}
            {programs.length > 2 && (
              <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 pl-1">
                +{programs.length - 2} program lainnya
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "students",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Anak / Siswa
        </span>
      ),
      cell: ({ row }) => {
        const profile = row.original;
        if (profile.user_type !== "parent") {
          return (
            <span className="text-xs text-slate-400 italic">
              Bukan orang tua / wali
            </span>
          );
        }

        const students = profile.students;
        if (!students || students.length === 0) {
          return (
            <span className="text-xs text-slate-400 italic">
              Belum ada siswa
            </span>
          );
        }

        return (
          <div className="flex flex-col gap-1 max-w-[220px]">
            {students.slice(0, 2).map((stu) => (
              <span
                key={stu.id}
                className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 border border-sky-200/70 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-900/60 truncate"
                title={stu.name}
              >
                <User className="h-3 w-3 shrink-0 text-sky-500" />
                <span className="truncate">{stu.name}</span>
              </span>
            ))}
            {students.length > 2 && (
              <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 pl-1">
                +{students.length - 2} siswa lainnya
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "phone",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Telepon
        </span>
      ),
      cell: ({ getValue }) => (
        <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-mono">
          <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          {getValue<string>() || "-"}
        </span>
      ),
    },
    {
      accessorKey: "gender",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Gender
        </span>
      ),
      cell: ({ getValue }) => {
        const gender = (getValue<string>() || "").toLowerCase();
        const label =
          gender === "male" ? "Laki-Laki" : gender === "female" ? "Perempuan" : gender;
        return <span className="text-xs text-slate-600 dark:text-slate-300">{label || "-"}</span>;
      },
    },
    {
      accessorKey: "birthdate",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Tgl Lahir
        </span>
      ),
      cell: ({ getValue }) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {getValue<string>() || "-"}
        </span>
      ),
    },
    {
      accessorKey: "education",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Pendidikan
        </span>
      ),
      cell: ({ getValue }) => {
        const edu = getValue<string>();
        return (
          <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            {edu || "-"}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) =>
        renderSortableHeader("Status", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ getValue }) => <StatusBadge status={getValue<string>()} />,
    },
    {
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const profile = row.original;
        const canEdit = checkHasPermission("profiles.update");
        const canDelete = checkHasPermission("profiles.delete");

        if (!canEdit && !canDelete) return null;

        return (
          <div className="flex justify-end gap-1">
            {canEdit && (
              <button
                onClick={() => onEdit(profile)}
                title="Edit"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <Edit2 className="h-4 w-4" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete(profile)}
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
