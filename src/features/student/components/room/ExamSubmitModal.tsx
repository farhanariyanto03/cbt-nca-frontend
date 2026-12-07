import { AlertTriangle, AlertCircle } from "lucide-react";

interface ExamSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  totalQuestions: number;
  answeredCount: number;
  doubtfulCount: number;
  remainingCount: number;
}

export function ExamSubmitModal({
  isOpen,
  onClose,
  onConfirm,
  totalQuestions,
  answeredCount,
  doubtfulCount,
  remainingCount,
}: ExamSubmitModalProps) {
  if (!isOpen) return null;

  const hasDoubtful = doubtfulCount > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-5 animate-in zoom-in-95">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 shrink-0">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Konfirmasi Selesaikan Ujian
            </h4>
            <p className="text-xs sm:text-sm text-slate-400">
              Apakah Anda yakin ingin mengakhiri dan mengirimkan jawaban sesi ujian ini?
            </p>
          </div>
        </div>

        {/* Warning Ragu-ragu (Blocking) */}
        {hasDoubtful ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-rose-900 dark:text-rose-200">
                Tidak Dapat Menyelesaikan Ujian!
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-300/90 leading-relaxed">
                Masih ada <strong>{doubtfulCount} butir soal</strong> yang ditandai <strong>ragu-ragu</strong>. Harap periksa kembali dan hilangkan tanda ragu-ragu pada semua soal sebelum mengirimkan jawaban.
              </p>
            </div>
          </div>
        ) : remainingCount > 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300 space-y-1">
            <p>• Masih ada <strong>{remainingCount} butir soal</strong> yang belum Anda jawab.</p>
          </div>
        ) : null}

        {/* 3-Column Summary Cards */}
        <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <div className="text-center">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Terjawab
            </span>
            <span className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {answeredCount} <span className="text-xs font-normal text-slate-400">/ {totalQuestions}</span>
            </span>
          </div>
          <div className="text-center border-x border-slate-200 dark:border-slate-700/60">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Ragu-ragu
            </span>
            <span className={`text-base sm:text-lg font-bold tabular-nums ${hasDoubtful ? "text-rose-600 dark:text-rose-400" : "text-slate-600 dark:text-slate-300"}`}>
              {doubtfulCount}
            </span>
          </div>
          <div className="text-center">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Belum Dijawab
            </span>
            <span className="text-base sm:text-lg font-bold text-rose-500 tabular-nums">
              {remainingCount}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-10 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 bg-transparent border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            Kembali Mengerjakan
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={hasDoubtful}
            title={hasDoubtful ? "Hilangkan tanda ragu-ragu terlebih dahulu" : undefined}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-emerald-600 cursor-pointer"
          >
            Kirim Jawaban Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
