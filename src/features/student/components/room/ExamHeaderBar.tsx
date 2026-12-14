import {
  BookOpen,
  Layers,
  CheckCircle2,
  Clock,
  Send,
  ShieldCheck,
  ShieldAlert,
  Maximize2,
} from "lucide-react";

interface ExamHeaderBarProps {
  examTitle: string;
  modulTitle?: string;
  totalQuestions: number;
  secondsLeft: number;
  isUrgent: boolean;
  onFinishClick: () => void;
  formatTimer: (seconds: number) => string;
  violationCount?: number;
  maxViolations?: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function ExamHeaderBar({
  examTitle,
  modulTitle,
  totalQuestions,
  secondsLeft,
  isUrgent,
  onFinishClick,
  formatTimer,
  violationCount = 0,
  maxViolations = 3,
  isFullscreen = true,
  onToggleFullscreen,
}: ExamHeaderBarProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-5">
        {/* Left: Info Modul & Nama Ujian */}
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="space-y-1 sm:space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <Layers className="h-3.5 w-3.5" />
                {modulTitle || "Modul Pembelajaran"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                {totalQuestions} Butir Soal
              </span>
              {violationCount === 0 ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Mode Aman
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/40 animate-pulse">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                  {violationCount}/{maxViolations} Peringatan
                </span>
              )}
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight break-words">
              {examTitle}
            </h1>
            <p className="text-[11.5px] sm:text-xs text-slate-500 dark:text-slate-400">
              Sesi Ujian CBT Siswa — Kerjakan setiap butir soal dengan teliti dan cermat.
            </p>
          </div>
        </div>

        {/* Right: Live Timer & Finish Button */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
          {/* Tombol Fullscreen jika tidak aktif */}
          {!isFullscreen && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex items-center gap-1.5 rounded-2xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all cursor-pointer"
              title="Aktifkan Layar Penuh"
            >
              <Maximize2 className="h-4 w-4" />
              <span className="hidden sm:inline">Layar Penuh</span>
            </button>
          )}
          {/* Live Timer Pill */}
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-2 dark:border-slate-800 dark:bg-slate-800/60 shadow-xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-700/60 text-blue-600 dark:text-blue-400 shadow-xs">
              <Clock
                className={`h-4.5 w-4.5 ${
                  isUrgent
                    ? "animate-pulse text-rose-500"
                    : "text-blue-600 dark:text-blue-400"
                }`}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Sisa Waktu
              </span>
              <span
                className={`font-mono text-base font-black tracking-wider leading-none ${
                  isUrgent
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-800 dark:text-slate-100"
                }`}
              >
                {formatTimer(secondsLeft)}
              </span>
            </div>
          </div>

          {/* Selesai Ujian Action */}
          <button
            type="button"
            onClick={onFinishClick}
            className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Selesai Ujian</span>
          </button>
        </div>
      </div>
    </div>
  );
}
