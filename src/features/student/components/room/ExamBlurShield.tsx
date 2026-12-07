import React from "react";
import { EyeOff, ShieldAlert, MousePointerClick } from "lucide-react";

interface ExamBlurShieldProps {
  isBlurred: boolean;
  isScreenshotAttempted: boolean;
}

/**
 * Komponen Pelindung Buram (Anti-Screenshot / Snipping Tool Shield):
 * - Aktif ketika jendela browser kehilangan fokus (window.blur), misalnya saat pengguna
 *   mengaktifkan Snipping Tool (Win+Shift+S), aplikasi perekam layar, atau mengklik di luar jendela.
 * - Mengaburkan seluruh konten soal dengan backdrop-blur ekstrem dan latar gelap,
 *   sehingga screenshot hanya akan menangkap layar buram/kosong.
 * - Menampilkan notifikasi peringatan jika tombol PrintScreen ditekan.
 */
export const ExamBlurShield: React.FC<ExamBlurShieldProps> = ({
  isBlurred,
  isScreenshotAttempted,
}) => {
  return (
    <>
      {/* 1. Screenshot Toast Banner (Muncul saat tombol PrintScreen ditekan) */}
      {isScreenshotAttempted && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl bg-rose-600 text-white px-5 py-3 shadow-2xl animate-in slide-in-from-top duration-200 border border-rose-400/50">
          <ShieldAlert className="h-5 w-5 animate-pulse shrink-0" />
          <div className="text-xs font-bold leading-tight">
            <span>Tangkapan Layar (Screenshot) Dilarang!</span>
            <p className="font-normal opacity-90 text-[11px]">
              Aktivitas tangkapan layar terdeteksi oleh sistem.
            </p>
          </div>
        </div>
      )}

      {/* 2. Fullscreen Blur Overlay saat window kehilangan fokus */}
      {isBlurred && (
        <div
          role="presentation"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.focus();
            }
          }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 backdrop-blur-3xl p-6 text-center select-none transition-all duration-150 animate-in fade-in cursor-pointer"
        >
          <div className="max-w-md space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-amber-400 border border-slate-700 shadow-xl">
              <EyeOff className="h-8 w-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-white tracking-tight">
                Jendela Kehilangan Fokus
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Tampilan soal disembunyikan untuk menjaga kerahasiaan ujian CBT
                dan mencegah tangkapan layar (*screenshot*).
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-xl bg-blue-600/20 border border-blue-500/30 px-4 py-2 text-xs font-semibold text-blue-300">
              <MousePointerClick className="h-4 w-4 animate-bounce" />
              <span>Klik di mana saja untuk kembali fokus</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExamBlurShield;
