"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  ArrowUpDown,
  Calendar,
  Clock,
  Shuffle,
  Eye,
  BookOpen,
  HelpCircle,
  Users,
} from "lucide-react";
import type { Exam } from "@/features/operasional/exam/types/exam.type";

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

function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return dateStr;
  }
}

export const getRekapExamColumns = (
  onViewResults?: (exam: Exam) => void,
): ColumnDef<Exam>[] => [
    {
      accessorKey: "title",
      header: ({ column }) =>
        renderSortableHeader("Nama Ujian", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ row }) => {
        const exam = row.original;
        return (
          <div className="flex items-start gap-3 min-w-[220px]">
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                {exam.title}
              </span>
              {exam.description && (
                <span className="text-[11.5px] text-slate-400 line-clamp-1 max-w-[280px]">
                  {exam.description.length > 35
                    ? exam.description.slice(0, 35) + "..."
                    : exam.description}
                </span>
              )}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
                  <HelpCircle className="h-3 w-3 text-slate-400" />
                  {exam.exam_questions_count ?? 0} Soal
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "start_time",
      header: ({ column }) =>
        renderSortableHeader("Jadwal & Durasi Ujian", () =>
          column.toggleSorting(column.getIsSorted() === "asc")
        ),
      cell: ({ row }) => {
        const exam = row.original;
        const duration = exam.duration;

        return (
          <div className="flex flex-col gap-1 min-w-[170px]">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{formatDateTime(exam.start_time)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="text-slate-300 dark:text-slate-600">s/d</span>
              <span>{formatDateTime(exam.finish_time)}</span>
            </div>
            {duration ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-[10.5px] font-semibold px-1.5 py-0.5 w-fit mt-0.5">
                <Clock className="h-3 w-3" />
                {duration} Menit
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      id: "settings",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Pengaturan
        </span>
      ),
      cell: ({ row }) => {
        const exam = row.original;
        return (
          <div className="flex flex-wrap gap-1 max-w-[180px]">
            <span
              title={exam.random_question ? "Soal Diacak" : "Soal Berurutan"}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${exam.random_question
                  ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400 line-through opacity-70"
                }`}
            >
              <Shuffle className="h-2.5 w-2.5" />
              Acak Soal
            </span>
            <span
              title={exam.random_option ? "Opsi Pilihan Diacak" : "Opsi Pilihan Berurutan"}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${exam.random_option
                  ? "bg-purple-50 dark:bg-purple-950/50 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400 line-through opacity-70"
                }`}
            >
              <Shuffle className="h-2.5 w-2.5" />
              Acak Opsi
            </span>
            <span
              title={exam.show_result ? "Hasil/Nilai Ditampilkan" : "Hasil/Nilai Disembunyikan"}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${exam.show_result
                  ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400 line-through opacity-70"
                }`}
            >
              <Eye className="h-2.5 w-2.5" />
              Lihat Nilai
            </span>
            <span
              title={exam.show_discussion ? "Pembahasan Ditampilkan" : "Pembahasan Disembunyikan"}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${exam.show_discussion
                  ? "bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300"
                  : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400 line-through opacity-70"
                }`}
            >
              <BookOpen className="h-2.5 w-2.5" />
              Pembahasan
            </span>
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
        const status = (row.original.status || "draft").toLowerCase();
        const isPublished = status === "published";

        const badgeClass = isPublished
          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800";

        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isPublished ? "bg-emerald-500" : "bg-amber-500"
                }`}
            />
            {isPublished ? "Published" : "Draft"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400 text-right block">
          Aksi
        </span>
      ),
      cell: ({ row }) => {
        const exam = row.original;

        return (
          <div className="flex justify-end items-center gap-2">
            {onViewResults && (
              <button
                type="button"
                onClick={() => onViewResults(exam)}
                title="Lihat Hasil Ujian Siswa"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition active:scale-[0.98] cursor-pointer shadow-xs shadow-blue-600/20"
              >
                <Users className="h-3.5 w-3.5" />
                Hasil Siswa
              </button>
            )}
          </div>
        );
      },
    },
  ];
