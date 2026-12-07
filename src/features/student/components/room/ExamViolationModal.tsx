import React from "react";
import { PauseCircle, BookOpen, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

interface ExamViolationModalProps {
  isOpen: boolean;
  violationCount: number;
  maxViolations?: number;
  reason?: string;
  onDismiss: () => void;
}

/**
 * Modal Peringatan / Jeda Ujian Siswa (Clean CBT Style):
 * - Menampilkan informasi jeda ujian saat siswa beralih jendela.
 * - Menampilkan kuota batas peringatan toleransi (misal 1/3, 2/3, 3/3).
 * - Memberikan peringatan tegas saat mencapai toleransi terakhir (3/3) bahwa pelanggaran
 *   berikutnya akan memicu Auto-Submit seketika.
 */
export const ExamViolationModal: React.FC<ExamViolationModalProps> = ({
  isOpen,
  violationCount,
  maxViolations = 3,
  reason = "Anda terdeteksi meninggalkan jendela ruang ujian.",
  onDismiss,
}) => {
  if (!isOpen) return null;

  const isLastWarning = violationCount >= maxViolations;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-xl md:max-w-2xl overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl transition-all">
        <div className="p-7 sm:p-8 space-y-6">
          {/* Header Icon & Title */}
          <div className="flex items-start gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${
                isLastWarning
                  ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50"
                  : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50"
              }`}
            >
              {isLastWarning ? (
                <AlertTriangle className="h-7 w-7" />
              ) : (
                <PauseCircle className="h-7 w-7" />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold border bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200/50 dark:border-blue-800/40">
                <BookOpen className="h-3.5 w-3.5" />
                Tata Tertib Ujian CBT
              </div>
              <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                {isLastWarning ? "Batas Toleransi Terakhir" : "Pengerjaan Ujian Dijeda"}
              </h3>
            </div>
          </div>

          {/* Reason Card */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-2">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {reason}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Mohon tetap berada pada jendela ujian ini hingga seluruh butir soal
              selesai dikerjakan.
            </p>
          </div>

          {/* Stats & Quota Badge */}
          {isLastWarning ? (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/40 p-5 space-y-2 text-amber-950 dark:text-amber-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-amber-800 dark:text-amber-300">
                  Kesempatan Toleransi Terakhir ({violationCount}/{maxViolations})
                </span>
                <span className="inline-flex items-center rounded-lg bg-amber-600 px-3 py-1 font-mono text-xs font-bold text-white shadow-xs">
                  Batas Maksimal
                </span>
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
                Ini adalah batas toleransi terakhir Anda. Jika Anda meninggalkan jendela ujian kembali, sistem akan langsung{" "}
                <strong>menyelesaikan dan mengumpulkan lembar ujian secara otomatis (Auto-Submit)</strong>.
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-5">
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <Clock className="h-4 w-4 text-blue-500 shrink-0" />
                  Batas Toleransi Peringatan:
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Tersisa {Math.max(0, maxViolations - violationCount)} kesempatan sebelum ujian dikumpulkan otomatis
                </span>
              </div>
              <span className="inline-flex items-center rounded-xl bg-slate-900 dark:bg-slate-100 px-3.5 py-1.5 font-mono text-sm font-black text-white dark:text-slate-900 shadow-xs">
                {violationCount} / {maxViolations}
              </span>
            </div>
          )}

          {/* Action Button */}
          <div>
            <button
              type="button"
              onClick={onDismiss}
              className={`w-full flex items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all cursor-pointer active:scale-[0.98] ${
                isLastWarning
                  ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
              }`}
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>
                {isLastWarning ? "Saya Mengerti & Lanjutkan Peringatan Terakhir" : "Lanjutkan Mengerjakan Soal"}
              </span>
            </button>
            <p className="mt-2.5 text-center text-xs text-slate-400 dark:text-slate-500">
              Klik tombol di atas untuk melanjutkan pengerjaan soal ujian
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamViolationModal;
