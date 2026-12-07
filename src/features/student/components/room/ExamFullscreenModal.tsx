import React from "react";
import { Maximize2, CheckCircle2, BookOpen, Clock } from "lucide-react";

interface ExamFullscreenModalProps {
  isOpen: boolean;
  onEnterFullscreen: () => void;
  examTitle?: string;
}

/**
 * Modal Pemblokir Wajib Fullscreen:
 * - Menutupi seluruh layar jika siswa belum atau keluar dari mode fullscreen.
 * - Membekukan akses pengerjaan soal hingga siswa mengaktifkan kembali mode layar penuh.
 */
export const ExamFullscreenModal: React.FC<ExamFullscreenModalProps> = ({
  isOpen,
  onEnterFullscreen,
  examTitle,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-xl md:max-w-2xl overflow-hidden rounded-3xl border border-slate-700/60 bg-white dark:bg-slate-900 shadow-2xl transition-all">
        <div className="p-7 sm:p-8 space-y-6">
          {/* Header Icon & Title */}
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 shadow-inner">
              <Maximize2 className="h-7 w-7 animate-pulse" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 dark:bg-blue-900/40 px-3 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-300">
                <BookOpen className="h-3.5 w-3.5" />
                Ruang Ujian CBT
              </div>
              <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                Wajib Layar Penuh (Fullscreen)
              </h2>
              {examTitle && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {examTitle}
                </p>
              )}
            </div>
          </div>

          {/* Description & Rules */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-3">
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-medium">
              Untuk kelancaran dan ketertiban evaluasi, sistem CBT
              mengharuskan Anda berada dalam mode <strong>Layar Penuh</strong> selama
              mengerjakan soal.
            </p>

            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                <span>
                  Keluar dari mode layar penuh akan menjeda sesi pengerjaan ujian.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                <span>
                  Harap tetap fokus pada halaman ini hingga seluruh butir soal selesai
                  dikerjakan.
                </span>
              </li>
            </ul>
          </div>

          {/* Action Button */}
          <div>
            <button
              type="button"
              onClick={onEnterFullscreen}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all cursor-pointer active:scale-[0.98]"
            >
              <Maximize2 className="h-5 w-5" />
              <span>Aktifkan Layar Penuh & Lanjutkan</span>
            </button>
            <p className="mt-2.5 text-center text-xs text-slate-400 dark:text-slate-500">
              Klik tombol di atas untuk mengaktifkan tampilan layar penuh browser
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamFullscreenModal;
