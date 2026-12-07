import { AlertCircle, HelpCircle, RotateCcw } from "lucide-react";

export function StudentAnswersLoadingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="h-36 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 animate-pulse"
        />
      ))}
    </div>
  );
}

export function StudentAnswersErrorState({
  onRetry,
  isRetrying = false,
  cooldownSeconds = 0,
}: {
  onRetry?: () => void;
  isRetrying?: boolean;
  cooldownSeconds?: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20">
      <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
      <p className="text-sm font-semibold text-red-700 dark:text-red-400">
        Gagal memuat jawaban siswa.
      </p>
      <p className="text-xs text-slate-400 mt-1 mb-4">
        Silakan coba periksa koneksi atau segarkan kembali data lembar jawaban.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-500 text-white transition cursor-pointer disabled:opacity-50 active:scale-95 shadow-xs"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isRetrying ? "animate-spin" : ""}`} />
          <span>
            {cooldownSeconds > 0
              ? `Tunggu (${cooldownSeconds}s)`
              : isRetrying
              ? "Memuat..."
              : "Coba Lagi"}
          </span>
        </button>
      )}
    </div>
  );
}

export function StudentAnswersEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <HelpCircle className="h-10 w-10 text-slate-300 mb-2" />
      <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">
        Tidak ada soal yang sesuai dengan filter
      </p>
      <p className="text-xs text-slate-400 mt-0.5">
        Coba pilih tab filter lain di atas.
      </p>
    </div>
  );
}
