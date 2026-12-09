import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Clock, Eye, User } from "lucide-react";
import type { ParentExamRecapItem } from "../../types/parent.types";

const formatDate = (val?: string | null) => {
  if (!val) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(val));
  } catch {
    return val;
  }
};

interface GetParentExamColumnsParams {
  pageIndex: number;
  pageSize: number;
  onSelectExamStudent: (item: ParentExamRecapItem) => void;
}

export const getParentExamColumns = ({
  pageIndex,
  pageSize,
  onSelectExamStudent,
}: GetParentExamColumnsParams): ColumnDef<ParentExamRecapItem>[] => [
  {
    id: "no",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        No
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-xs text-slate-400 font-mono">
        {pageIndex * pageSize + row.index + 1}
      </span>
    ),
  },
  {
    id: "student",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Siswa
      </span>
    ),
    cell: ({ row }) => {
      const student = row.original.student || row.original.profile;
      return (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="font-bold text-slate-900 dark:text-slate-100 block text-xs truncate">
              {student?.name || "Siswa"}
            </span>
            {student?.phone && (
              <span className="text-[11px] text-slate-400">{student.phone}</span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    id: "exam",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Ujian & Modul
      </span>
    ),
    cell: ({ row }) => {
      const exam = row.original.exam;
      return (
        <div className="space-y-0.5 max-w-[260px]">
          <p className="font-bold text-slate-900 dark:text-slate-100 text-xs truncate">
            {exam?.title || "Ujian"}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            {exam?.program?.name && (
              <span className="rounded-md bg-blue-50 dark:bg-blue-950/50 px-1.5 py-0.5 font-medium text-blue-700 dark:text-blue-300">
                {exam.program.name}
              </span>
            )}
            {exam?.modul?.name && (
              <span className="truncate">{exam.modul.name}</span>
            )}
          </div>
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
      const status = row.original.status;
      if (status === "completed") {
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            Selesai
          </span>
        );
      }
      if (status === "ongoing") {
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
            <Clock className="h-3 w-3 animate-pulse" />
            Berjalan
          </span>
        );
      }
      return (
        <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          Belum Mulai
        </span>
      );
    },
  },
  {
    accessorKey: "score",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Nilai
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      if (item.status !== "completed") {
        return <span className="text-xs text-slate-400">-</span>;
      }
      const score = Number(item.score ?? 0);
      return (
        <div className="flex flex-col gap-0.5">
          <span
            className={`text-sm font-black tabular-nums ${
              score >= 75
                ? "text-emerald-600 dark:text-emerald-400"
                : score >= 60
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {score}
          </span>
          {item.pending_essay_count > 0 && (
            <span className="text-[10.5px] font-medium text-amber-600 dark:text-amber-400">
              {item.pending_essay_count} esai menunggu
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: "time",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Waktu Selesai
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
        {formatDate(
          row.original.finished_at ||
            row.original.started_at ||
            row.original.created_at
        )}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectExamStudent(item);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 text-blue-500" />
            <span>Detail Jawaban</span>
          </button>
        </div>
      );
    },
  },
];
