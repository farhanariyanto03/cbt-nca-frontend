import type { ColumnDef } from "@tanstack/react-table";
import { ChevronRight, Clock, Trophy, User } from "lucide-react";
import type { RekapPracticeStudentSummary } from "../../types/rekap-practice.types";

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

interface GetPracticeStudentsColumnsParams {
  onViewStudentHistory: (student: RekapPracticeStudentSummary) => void;
}

export const getPracticeStudentsColumns = ({
  onViewStudentHistory,
}: GetPracticeStudentsColumnsParams): ColumnDef<RekapPracticeStudentSummary>[] => [
  {
    accessorKey: "name",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Siswa
      </span>
    ),
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
            <User className="h-4 w-4" />
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-slate-100 block text-xs">
              {s.name}
            </span>
            {s.phone && (
              <span className="text-[11px] text-slate-400">{s.phone}</span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "total_sessions",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Total Latihan
      </span>
    ),
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="inline-flex items-center gap-1.5 text-xs">
          <span className="font-bold text-slate-900 dark:text-slate-100">
            {s.total_sessions}x
          </span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
            ({s.completed_sessions} selesai)
          </span>
          {s.ongoing_sessions > 0 && (
            <span className="rounded-md bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
              {s.ongoing_sessions} berjalan
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "best_score",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Nilai & Poin Terbaik
      </span>
    ),
    cell: ({ row }) => {
      const s = row.original;
      return s.best_score !== null ? (
        <div className="inline-flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Trophy className="h-3.5 w-3.5" />
            {s.best_score}%
          </span>
          {s.best_points !== null && s.best_points !== undefined && (
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              {s.best_points.toLocaleString("id-ID")} Poin
            </span>
          )}
        </div>
      ) : (
        <span className="text-xs text-slate-400">-</span>
      );
    },
  },
  {
    accessorKey: "average_score",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Rata-rata Nilai & Poin
      </span>
    ),
    cell: ({ row }) => {
      const s = row.original;
      return s.average_score !== null ? (
        <div className="inline-flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {s.average_score}%
          </span>
          {s.average_points !== null && s.average_points !== undefined && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {s.average_points.toLocaleString("id-ID")} Poin
            </span>
          )}
        </div>
      ) : (
        <span className="text-xs text-slate-400">-</span>
      );
    },
  },
  {
    accessorKey: "last_practiced_at",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Aktivitas Terakhir
      </span>
    ),
    cell: ({ row }) => (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 text-slate-400" />
        {formatDate(row.original.last_practiced_at)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewStudentHistory(s);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
          >
            <span>Lihat Riwayat</span>
            <ChevronRight className="h-3.5 w-3.5 text-blue-500" />
          </button>
        </div>
      );
    },
  },
];
