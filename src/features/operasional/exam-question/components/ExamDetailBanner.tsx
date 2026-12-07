import {
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  KeyRound,
  Shuffle,
  Eye,
} from "lucide-react";
import type { Exam } from "@/features/operasional/exam/types/exam.type";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { Program } from "@/features/master-data/programs/types/program.type";

type ExamDetailBannerProps = {
  exam?: Exam | null;
  modul?: Modul | null;
  program?: Program | null;
};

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

export function ExamDetailBanner({
  exam,
  modul,
  program,
}: ExamDetailBannerProps) {
  const tokenValue = exam?.token_exam;
  const hasToken =
    tokenValue === true ||
    (typeof tokenValue === "string" && tokenValue.length > 0) ||
    Boolean(exam?.token_required);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Exam Title & Context */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50 mt-0.5">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-md border border-blue-100 dark:border-blue-900/50">
                <BookOpen className="h-3 w-3" />
                {modul?.name || "Modul"}
              </span>
              {program?.name && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  <GraduationCap className="h-3 w-3 text-slate-400" />
                  {program.name}
                </span>
              )}
              {exam?.status && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                    exam.status.toLowerCase() === "published"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      exam.status.toLowerCase() === "published"
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                    }`}
                  />
                  {exam.status}
                </span>
              )}
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {exam?.title || "Memuat Ujian..."}
            </h2>

            {exam?.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 max-w-2xl">
                {exam.description}
              </p>
            )}
          </div>
        </div>

        {/* Exam Schedule & Settings */}
        {exam && (
          <div className="flex flex-col sm:flex-row sm:items-center lg:flex-col lg:items-end gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 dark:border-slate-800">
            <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  {formatDateTime(exam.start_time)} s/d {formatDateTime(exam.finish_time)}
                </span>
              </div>
              {exam.duration ? (
                <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Durasi: {exam.duration} Menit</span>
                </div>
              ) : null}
            </div>

            {/* Setting tags */}
            <div className="flex flex-wrap items-center gap-1.5">
              {hasToken && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900/60 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-amber-700 dark:text-amber-400">
                  <KeyRound className="h-3 w-3 text-amber-500" />
                  {typeof tokenValue === "string" ? tokenValue : "Token Aktif"}
                </span>
              )}
              {exam.random_question && (
                <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-1.5 py-0.5 text-[10.5px] font-medium text-indigo-700 dark:text-indigo-300">
                  <Shuffle className="h-2.5 w-2.5" />
                  Acak Soal
                </span>
              )}
              {exam.random_option && (
                <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 px-1.5 py-0.5 text-[10.5px] font-medium text-purple-700 dark:text-purple-300">
                  <Shuffle className="h-2.5 w-2.5" />
                  Acak Opsi
                </span>
              )}
              {exam.show_result && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-300">
                  <Eye className="h-2.5 w-2.5" />
                  Lihat Nilai
                </span>
              )}
              {exam.show_discussion && (
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-1.5 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300">
                  <BookOpen className="h-2.5 w-2.5" />
                  Pembahasan
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
