import type { ColumnDef } from "@tanstack/react-table";
import { Clock, Eye, Star, User } from "lucide-react";
import { PRACTICE_DIFFICULTY_META } from "@/features/student/types/practice.types";
import type { RekapPracticeItem } from "../../types/parent.types";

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

interface GetParentPracticeColumnsParams {
  pageIndex: number;
  pageSize: number;
  onSelectPractice: (practiceId: string) => void;
}

export const getParentPracticeColumns = ({
  pageIndex,
  pageSize,
  onSelectPractice,
}: GetParentPracticeColumnsParams): ColumnDef<RekapPracticeItem>[] => [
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
      const student = row.original.student;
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
    id: "modul",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Modul & Tahapan
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      const diffMeta =
        PRACTICE_DIFFICULTY_META[item.difficulty] ||
        PRACTICE_DIFFICULTY_META.easy;
      return (
        <div className="space-y-1 max-w-[240px]">
          <p className="font-bold text-slate-900 dark:text-slate-100 text-xs truncate">
            {item.modul_name || item.question_bank_name || "Latihan Soal"}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {item.program_name && (
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
                {item.program_name}
              </span>
            )}
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${diffMeta.badgeClass}`}
            >
              {diffMeta.label}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    id: "result",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Hasil Jawaban
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      return (
        <div className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
          <span className="text-slate-700 dark:text-slate-300">
            {item.total_questions} Soal
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">
            • {item.correct_count} Benar
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            • {item.wrong_count} Salah
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "score",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Nilai & Poin
      </span>
    ),
    cell: ({ row }) => {
      const item = row.original;
      const isCompleted = item.status === "completed";
      return isCompleted ? (
        <div className="inline-flex flex-col items-start gap-0.5">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-sm font-black ${
                item.is_passed
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {item.score}
            </span>
            <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
              • {(item.points ?? 0).toLocaleString("id-ID")} Poin
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-2.5 w-2.5 ${
                  s <= item.stars
                    ? "fill-amber-400 text-amber-500"
                    : "text-slate-200 dark:text-slate-700"
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-400">
          <Clock className="h-3 w-3 animate-pulse" />
          Berjalan
        </span>
      );
    },
  },
  {
    id: "time",
    header: () => (
      <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
        Waktu Pengerjaan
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
              onSelectPractice(item.id);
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
