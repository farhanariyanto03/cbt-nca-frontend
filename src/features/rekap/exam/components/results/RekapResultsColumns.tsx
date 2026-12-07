import type { ColumnDef } from "@tanstack/react-table";
import type { ExamStudentDetail } from "../../types/rekap-student-answer.types";
import { Mail, Award, Eye, AlertCircle } from "lucide-react";

function formatDateTime(dateStr: string | null | undefined): string {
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

interface GetRekapResultsColumnsOptions {
  onSelectStudent: (student: { id: string; name: string }) => void;
}

export function getRekapResultsColumns({
  onSelectStudent,
}: GetRekapResultsColumnsOptions): ColumnDef<ExamStudentDetail>[] {
  return [
    {
      accessorKey: "name",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Siswa
        </span>
      ),
      cell: ({ row }) => {
        const item = row.original;
        const profile = item.profile || item.student;
        const name = profile?.name || "Siswa";

        return (
          <div className="flex items-center gap-3 min-w-56">
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                {name}
              </span>
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400">
                {profile?.user?.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                    <span className="truncate max-w-40">{profile.user.email}</span>
                  </span>
                )}
              </div>
              {item.pending_essay_count && item.pending_essay_count > 0 ? (
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-semibold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap shadow-2xs">
                    <AlertCircle className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    {item.pending_essay_count} Esai Belum Dinilai
                  </span>
                </div>
              ) : null}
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
        const item = row.original;
        const status = (item.status || "not_started").toLowerCase();
        const isCompleted = status === "completed" || status === "finished" || Boolean(item.finished_at);
        const isInProgress = !isCompleted && (status === "in_progress" || status === "ongoing" || Boolean(item.started_at));

        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
              isCompleted
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                : isInProgress
                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800"
                : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCompleted ? "bg-emerald-500" : isInProgress ? "bg-amber-500" : "bg-slate-400"
              }`}
            />
            {isCompleted ? "Selesai" : isInProgress ? "Mengerjakan" : "Belum Mulai"}
          </span>
        );
      },
    },
    {
      accessorKey: "score",
      header: () => (
        <div className="text-center">
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Nilai
          </span>
        </div>
      ),
      cell: ({ row }) => {
        const item = row.original;
        const score = item.score;
        const status = (item.status || "").toLowerCase();
        const isCompleted = status === "completed" || status === "finished" || Boolean(item.finished_at);

        if (!isCompleted && score === null) {
          return <div className="text-center text-xs text-slate-400">-</div>;
        }

        return (
          <div className="flex items-center justify-center gap-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60 shrink-0">
              <Award className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
              {score ?? 0}
            </span>
            <span className="text-[11px] text-slate-400">Poin</span>
          </div>
        );
      },
    },
    {
      id: "timeline",
      header: () => (
        <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
          Waktu Pengerjaan
        </span>
      ),
      cell: ({ row }) => {
        const startedAt = row.original.started_at;
        const finishedAt = row.original.finished_at;

        if (!startedAt) {
          return <span className="text-xs text-slate-400 italic">Belum dikerjakan</span>;
        }

        return (
          <div className="flex flex-col gap-0.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span>Mulai:</span>
              <span className="text-slate-700 dark:text-slate-200">{formatDateTime(startedAt)}</span>
            </div>
            {finishedAt && (
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <span>Selesai:</span>
                <span className="text-slate-700 dark:text-slate-200">{formatDateTime(finishedAt)}</span>
              </div>
            )}
          </div>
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
        const item = row.original;
        const profile = item.profile || item.student;
        const name = profile?.name || "Siswa";
        const status = (item.status || "").toLowerCase();
        const isCompleted = status === "completed" || status === "finished" || Boolean(item.finished_at);
        const isInProgress = !isCompleted && (status === "in_progress" || status === "ongoing" || Boolean(item.started_at));
        const canViewAnswers = isCompleted || isInProgress || Boolean(item.started_at);
        const hasPendingEssay = Boolean(item.pending_essay_count && item.pending_essay_count > 0);

        return (
          <div className="flex justify-end items-center">
            <button
              type="button"
              disabled={!canViewAnswers}
              onClick={() =>
                onSelectStudent({
                  id: item.id,
                  name,
                })
              }
              title={
                !canViewAnswers
                  ? "Siswa belum mengerjakan"
                  : hasPendingEssay
                  ? "Koreksi jawaban esai siswa ini"
                  : "Lihat Lembar Jawaban"
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                !canViewAnswers
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed opacity-50"
                  : hasPendingEssay
                  ? "bg-amber-600 hover:bg-amber-500 text-white active:scale-[0.98] cursor-pointer shadow-xs shadow-amber-600/20"
                  : "bg-blue-600 hover:bg-blue-500 text-white active:scale-[0.98] cursor-pointer shadow-xs shadow-blue-600/20"
              }`}
            >
              {hasPendingEssay ? (
                <>
                  <Award className="h-3.5 w-3.5" />
                  <span>Koreksi Esai</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Lihat Jawaban</span>
                </>
              )}
            </button>
          </div>
        );
      },
    },
  ];
}
