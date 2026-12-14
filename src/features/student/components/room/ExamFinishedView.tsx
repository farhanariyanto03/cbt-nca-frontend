import {
  CheckCircle2,
  FileText,
  BookOpen,
  GraduationCap,
  AlertCircle,
} from "lucide-react";

interface ExamFinishedViewProps {
  examTitle: string;
  subject?: string;
  modulTitle?: string;
  totalQuestions: number;
  answeredCount: number;
  remainingCount: number;
  doubtfulCount?: number;
  onBackToDetail: () => void;
  onBackToDashboard?: () => void;
}

export function ExamFinishedView({
  examTitle,
  subject,
  modulTitle,
  totalQuestions,
  answeredCount,
  remainingCount,
  onBackToDetail,
  onBackToDashboard,
}: ExamFinishedViewProps) {
  const completionPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return (
    <div className="mx-auto max-w-xl px-3 sm:px-4 py-5 sm:py-10 text-center animate-in zoom-in-95 duration-300">
      <div className="rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900 space-y-5 sm:space-y-6">
        {/* Success Icon */}
        <div className="relative mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl sm:rounded-3xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/60 shadow-sm">
          <CheckCircle2 className="h-8 w-8 sm:h-10 sm:w-10 text-emerald-600 dark:text-emerald-400 stroke-[2.2]" />
        </div>

        {/* Header Title */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 px-3 py-1 text-[11px] sm:text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Sesi Ujian Telah Berakhir
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            Jawaban Berhasil Dikirim!
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Seluruh jawaban Anda telah tersimpan secara aman di server CBT NCA.
          </p>
        </div>

        {/* Exam Context Box */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3.5 sm:p-4 space-y-1 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {subject && (
              <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold">
                <GraduationCap className="h-3.5 w-3.5" />
                {subject}
              </span>
            )}
            {modulTitle && <span>• {modulTitle}</span>}
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-lg break-words">
            {examTitle}
          </h3>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5 sm:p-3.5 text-center">
            <span className="flex flex-wrap items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
              <BookOpen className="h-3 w-3 shrink-0" />
              Total Soal
            </span>
            <span className="text-lg sm:text-2xl font-black text-slate-800 dark:text-slate-200 tabular-nums">
              {totalQuestions}
            </span>
          </div>

          <div className="rounded-xl sm:rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 sm:p-3.5 text-center">
            <span className="flex flex-wrap items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mb-1">
              <CheckCircle2 className="h-3 w-3 shrink-0" />
              Terjawab
            </span>
            <span className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
              {answeredCount}
            </span>
          </div>

          <div className="rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5 sm:p-3.5 text-center">
            <span className="flex flex-wrap items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-400 dark:text-slate-500 mb-1">
              <AlertCircle className="h-3 w-3 text-slate-400 shrink-0" />
              Kosong
            </span>
            <span
              className={`text-lg sm:text-2xl font-black tabular-nums ${
                remainingCount > 0
                  ? "text-amber-500"
                  : "text-slate-700 dark:text-slate-300"
              }`}
            >
              {remainingCount}
            </span>
          </div>
        </div>

        {/* Progress bar info */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Kelengkapan Jawaban
            </span>
            <span className="text-blue-600 dark:text-blue-400 font-bold">
              {completionPercent}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full bg-linear-to-r from-blue-500 to-blue-800 transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onBackToDetail}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-2.5 px-6 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition-all active:scale-[0.98] cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Kembali ke Detail Ujian</span>
          </button>

          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-6 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <span>Ke Halaman Utama (Dashboard)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
