"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  Eye,
  Trash2,
  Pen,
  Calendar,
  Clock,
  MapPin,
  Video,
  BookOpen,
  ExternalLink,
  Repeat,
  Upload,
} from "lucide-react";
import type { TeachingSchedule, ClassType } from "../../types/teaching-schedule.types";
import { checkHasPermission } from "@/hooks/useHasPermission";
import { ScheduleStatusBadge, JournalStatusBadge } from "@/components/ui/status-badge";

const DAY_NAME_MAP: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
};

export const isTeachingDatePassedOrToday = (dateStr?: string | null): boolean => {
  if (!dateStr) return false;
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;
    return dateStr.slice(0, 10) <= todayStr;
  } catch {
    return false;
  }
};

const formatDate = (dateStr?: string | null, dayOfWeek?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const formatted = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);

    const dayName = dayOfWeek
      ? DAY_NAME_MAP[dayOfWeek.toLowerCase()] || dayOfWeek
      : new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(d);

    return `${dayName}, ${formatted}`;
  } catch {
    return dateStr;
  }
};

export const getClassTypeBadge = (classType: ClassType, roomOrLink?: string | null) => {
  const isUrl =
    roomOrLink && (roomOrLink.startsWith("http://") || roomOrLink.startsWith("https://"));

  if (classType === "online") {
    return (
      <div className="flex flex-col gap-1 items-start">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-400">
          <Video className="h-3 w-3" />
          Online
        </span>
        {roomOrLink && (
          isUrl ? (
            <a
              href={roomOrLink}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline max-w-[180px] truncate"
            >
              <span>Tautan Meeting</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[180px] truncate">
              {roomOrLink}
            </span>
          )
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 items-start">
      <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400">
        <MapPin className="h-3 w-3" />
        Tatap Muka (Offline)
      </span>
      {roomOrLink && (
        <span className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[180px] truncate">
          {roomOrLink}
        </span>
      )}
    </div>
  );
};

const renderSortableHeader = (label: string, onClick: () => void) => (
  <Button
    variant="ghost"
    size="sm"
    className="-ml-2 h-8 gap-1 px-2 text-[11.5px] font-semibold uppercase tracking-wide text-slate-400 hover:bg-transparent hover:text-slate-700 cursor-pointer"
    onClick={onClick}
  >
    {label}
    <ArrowUpDown className="h-3 w-3 opacity-60" />
  </Button>
);

export const getTeachingScheduleColumns = (
  onView: (schedule: TeachingSchedule) => void,
  onEdit?: (schedule: TeachingSchedule) => void,
  onDelete?: (schedule: TeachingSchedule) => void,
  onJournal?: (schedule: TeachingSchedule) => void
): ColumnDef<TeachingSchedule>[] => [
  {
    accessorKey: "title",
    header: ({ column }) =>
      renderSortableHeader("Judul Jadwal", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const schedule = row.original;
      return (
        <div className="flex items-start gap-3 max-w-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50 mt-0.5">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div className="space-y-1 min-w-0">
            <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs block truncate">
              {schedule.title}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {schedule.modul?.name && (
                <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-400">
                  {schedule.modul.name}
                </span>
              )}
              {schedule.group_id && (
                <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  <Repeat className="h-2.5 w-2.5" />
                  Berulang
                </span>
              )}
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "tentor.name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Tentor
      </span>
    ),
    cell: ({ row }) => {
      const schedule = row.original;
      const tentorName = schedule.tentor?.name || "Belum ditentukan";
      return (
        <div className="flex items-center gap-2">
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block truncate">
              {tentorName}
            </span>
            {schedule.tentor?.phone && (
              <span className="text-[10.5px] text-slate-400 block truncate">
                {schedule.tentor.phone}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "program.name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Program
      </span>
    ),
    cell: ({ row }) => {
      const programName = row.original.program?.name || "-";
      return (
        <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
          {programName}
        </span>
      );
    },
  },
  {
    accessorKey: "teaching_date",
    header: ({ column }) =>
      renderSortableHeader("Waktu & Tanggal", () =>
        column.toggleSorting(column.getIsSorted() === "asc")
      ),
    cell: ({ row }) => {
      const schedule = row.original;
      return (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
            <Calendar className="h-3.5 w-3.5 text-blue-500 shrink-0" />
            <span>{formatDate(schedule.teaching_date, schedule.day_of_week)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            <Clock className="h-3 w-3 text-slate-400 shrink-0" />
            <span>
              {schedule.start_time} - {schedule.end_time} WIB
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "class_type",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Tipe & Ruang/Link
      </span>
    ),
    cell: ({ row }) => {
      const schedule = row.original;
      return getClassTypeBadge(schedule.class_type, schedule.room_or_link);
    },
  },
  {
    accessorKey: "status",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Status
      </span>
    ),
    cell: ({ row }) => <ScheduleStatusBadge status={row.original.status} />,
  },
  {
    id: "journal_status",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Jurnal Mengajar
      </span>
    ),
    cell: ({ row }) => {
      const schedule = row.original;
      const canCreateJournal = checkHasPermission("teaching-journals.submit");
      const isDateReady = isTeachingDatePassedOrToday(schedule.teaching_date);

      if (!schedule.journal && !schedule.has_journal) {
        if (!isDateReady) {
          return (
            <span
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800"
              title="Jurnal baru dapat diisi pada atau setelah tanggal jadwal pelaksanaan"
            >
              Belum Waktunya
            </span>
          );
        }

        if (canCreateJournal && onJournal && schedule.status !== "cancelled") {
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJournal(schedule);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 transition cursor-pointer"
              title="Isi bukti foto dan materi yang telah diajarkan"
            >
              <Upload className="h-3 w-3" />
              <span>+ Isi Jurnal</span>
            </button>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-400 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
            Belum Diisi
          </span>
        );
      }
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onJournal?.(schedule);
          }}
          className="cursor-pointer hover:opacity-80 transition inline-flex items-center"
          title="Klik untuk melihat / revisi jurnal"
        >
          <JournalStatusBadge status={schedule.journal?.status || "submitted"} size="sm" />
        </button>
      );
    },
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const schedule = row.original;
      const canUpdate = checkHasPermission("teaching-schedules.update");
      const canDelete = checkHasPermission("teaching-schedules.delete");

      return (
        <div className="flex items-center justify-end gap-1">
          {/* View Detail */}
          <button
            onClick={() => onView(schedule)}
            title="Lihat Detail Jadwal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Edit */}
          {canUpdate && onEdit && schedule.status !== "completed" && (
            <button
              onClick={() => onEdit(schedule)}
              title="Ubah Jadwal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/60 dark:hover:text-blue-400 transition cursor-pointer"
            >
              <Pen className="h-4 w-4" />
            </button>
          )}

          {/* Delete */}
          {canDelete && onDelete && schedule.status !== "completed" && (
            <button
              onClick={() => onDelete(schedule)}
              title="Hapus Jadwal"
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
