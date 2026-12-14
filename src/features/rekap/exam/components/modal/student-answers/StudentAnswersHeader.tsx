import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Award, Clock, FileText, User, Calendar } from "lucide-react";
import { ButtonRefresh } from "@/components/ui/button-refresh";
import type { ExamStudentDetail } from "../../../types/rekap-student-answer.types";
import { formatDateTime } from "./studentAnswersUtils";
import { getExamStatusBadge, STUDENT_ANSWERS_THEME } from "./studentAnswersStyles";

interface StudentAnswersHeaderProps {
  displayName: string;
  examTitle?: string;
  examStudent?: ExamStudentDetail;
  totalScore: number;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  cooldownSeconds?: number;
  lastUpdated?: string | null;
}

export function StudentAnswersHeader({
  displayName,
  examTitle,
  examStudent,
  totalScore,
  onRefresh,
  isRefreshing = false,
  cooldownSeconds = 0,
  lastUpdated = null,
}: StudentAnswersHeaderProps) {
  const statusBadge = getExamStatusBadge(
    examStudent?.status,
    examStudent?.finished_at,
    examStudent?.started_at
  );

  return (
    <DialogHeader className={STUDENT_ANSWERS_THEME.header}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 pr-8 sm:pr-12">
        <div className="flex items-start gap-2.5 sm:gap-3">
          <div className={STUDENT_ANSWERS_THEME.headerIconBox}>
            <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="space-y-0.5 sm:space-y-1 min-w-0">
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 leading-snug">
              <span>Lembar Hasil Ujian: {displayName}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              {examTitle
                ? `Ujian: ${examTitle}`
                : "Detail lembar jawaban dan pembahasan per butir soal"}
            </DialogDescription>
          </div>
        </div>

        {/* Action Button: Rate-Limited Refresh */}
        {onRefresh && (
          <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
            {lastUpdated && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden md:inline">
                Diperbarui {lastUpdated}
              </span>
            )}
            <ButtonRefresh
              onClick={onRefresh}
              isRefreshing={isRefreshing}
              externalCooldownSeconds={cooldownSeconds}
              className="h-8 px-2.5 sm:px-3"
            />
          </div>
        )}
      </div>

      {/* Student & Score Summary Banner */}
      {examStudent && (
        <div className="mt-2.5 pt-2.5 sm:mt-4 sm:pt-4 border-t border-slate-200/60 dark:border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <User className="h-4 w-4 text-slate-400 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] uppercase text-slate-400 block">Siswa</span>
              <span className="font-semibold truncate block">{displayName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Award className="h-4 w-4 text-amber-500 shrink-0" />
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">Nilai Akhir</span>
              <span className="font-bold text-sm text-blue-600 dark:text-blue-400">
                {totalScore} Poin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">Status Ujian</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] uppercase text-slate-400 block">Waktu Selesai</span>
              <span className="text-[11px] truncate block">
                {formatDateTime(examStudent.finished_at)}
              </span>
            </div>
          </div>
        </div>
      )}
    </DialogHeader>
  );
}
