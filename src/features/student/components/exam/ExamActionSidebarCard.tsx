import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Clock,
  Info,
  KeyRound,
  Loader2,
  Lock,
  Play,
} from "lucide-react";

interface ExamActionSidebarCardProps {
  isCompleted: boolean;
  isExpired: boolean;
  isOngoing: boolean;
  isWaitingRoom: boolean;
  isLocked: boolean;
  tokenRequired: boolean;
  tokenInput: string;
  onTokenChange: (val: string) => void;
  agreed: boolean;
  onAgreedChange: (val: boolean) => void;
  errorMsg: string | null;
  canStart: boolean;
  isStarting: boolean;
  showResult?: boolean;
  showDiscussion?: boolean;
  score?: number;
  onStartExam: () => void;
  onViewDiscussion?: () => void;
  onBackToList: () => void;
}

export function ExamActionSidebarCard({
  isCompleted,
  isExpired,
  isOngoing,
  isWaitingRoom,
  isLocked,
  tokenRequired,
  tokenInput,
  onTokenChange,
  agreed,
  onAgreedChange,
  errorMsg,
  canStart,
  isStarting,
  showResult = false,
  showDiscussion = false,
  score,
  onStartExam,
  onViewDiscussion,
  onBackToList,
}: ExamActionSidebarCardProps) {
  return (
    <div>
      <div className="sticky top-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {isCompleted
              ? "Status Ujian"
              : isExpired
              ? "Waktu Berakhir"
              : isOngoing
              ? "Lanjutkan Ujian"
              : isWaitingRoom
              ? "Ruang Tunggu Ujian"
              : isLocked
              ? "Jadwal Ujian"
              : "Mulai Pengerjaan Ujian"}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {isCompleted
              ? "Anda telah menyelesaikan sesi ujian ini."
              : isExpired
              ? "Batas waktu pengerjaan sesi ujian ini telah berakhir. Anda tidak dapat lagi mengikuti atau memulai ujian ini."
              : isOngoing
              ? "Sesi pengerjaan Anda masih aktif, klik tombol di bawah untuk melanjutkan."
              : isWaitingRoom
              ? "Pintu ujian akan otomatis dibuka begitu hitung mundur waktu mulai selesai."
              : isLocked
              ? "Ujian ini belum dibuka atau telah melewati batas akhir pengerjaan."
              : tokenRequired
              ? "Masukkan token dari pengawas dan centang persetujuan untuk mulai."
              : "Centang persetujuan tata tertib di bawah ini untuk mulai mengerjakan."}
          </p>
        </div>

        {/* Token Verification Field */}
        {!isCompleted && !isExpired && tokenRequired && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:border-blue-500/20 dark:bg-blue-500/10 space-y-2.5">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Token Ujian:
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Masukkan token..."
                value={tokenInput}
                onChange={(e) => onTokenChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-bold tracking-wider uppercase text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              Token diberikan oleh pengawas atau instruktur ujian sebelum sesi dimulai.
            </p>
          </div>
        )}

        {/* Agreement Checkbox */}
        {!isCompleted && !isExpired && !isOngoing && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <input
              type="checkbox"
              id="page-agree-checkbox"
              checked={agreed}
              onChange={(e) => onAgreedChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <label
              htmlFor="page-agree-checkbox"
              className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none leading-relaxed"
            >
              Saya telah membaca seluruh tata tertib dan bersedia mengerjakan secara jujur.
            </label>
          </div>
        )}

        {/* Completed Score Summary */}
        {isCompleted && showResult && score !== undefined && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/80 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <div>
              <span className="block text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Nilai Ujian Anda
              </span>
              <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                Hasil pengerjaan sesi ini
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-black text-emerald-600 dark:text-emerald-400">
              <Award className="h-5 w-5" />
              <span className="text-xl">{score}</span>
              <span className="text-xs font-semibold text-emerald-600/70 dark:text-emerald-400/70">
                / 100
              </span>
            </div>
          </div>
        )}

        {/* Security Notice */}
        {!isCompleted && !isExpired && (
          <div className="flex items-start gap-2 text-[11px] text-slate-400 dark:text-slate-500">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-slate-400" />
            <span>
              Sistem CBT dilengkapi deteksi aktivitas tab browser dan batas waktu pengerjaan otomatis.
            </span>
          </div>
        )}

        {/* Error Message */}
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* CTA Button */}
        <div className="space-y-2.5">
          {isCompleted ? (
            <>
              {showDiscussion && onViewDiscussion && (
                <button
                  type="button"
                  onClick={onViewDiscussion}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-sm shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Lihat Pembahasan
                </button>
              )}
              <button
                type="button"
                onClick={onBackToList}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-all cursor-pointer dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Daftar Ujian
              </button>
            </>
          ) : isExpired ? (
            <button
              type="button"
              onClick={onBackToList}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-all cursor-pointer dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar Ujian
            </button>
          ) : isWaitingRoom ? (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 py-3 text-xs font-bold dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/50 shadow-none select-none"
            >
              <Clock className="h-3.5 w-3.5 animate-pulse text-blue-500" />
              <span>Menunggu Waktu Mulai Ujian</span>
            </button>
          ) : isLocked ? (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
            >
              <Lock className="h-3.5 w-3.5" />
              Ujian Belum Dibuka
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartExam}
              disabled={!canStart || isStarting}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all ${
                !canStart || isStarting
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600 shadow-none select-none"
                  : isOngoing
                  ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white cursor-pointer"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 text-white cursor-pointer"
              }`}
            >
              {isStarting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Memulai Sesi Ujian...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {isOngoing ? "Lanjutkan Sesi Ujian" : "Mulai Kerjakan Ujian"}
                  </span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Helper Hint when disabled */}
        {!isCompleted && !isExpired && !isLocked && !isWaitingRoom && !canStart && (
          <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 leading-snug">
            {tokenRequired && !tokenInput.trim() && !agreed
              ? "Masukkan token dan centang persetujuan untuk mengaktifkan tombol."
              : tokenRequired && !tokenInput.trim()
              ? "Masukkan token ujian untuk mengaktifkan tombol."
              : !agreed
              ? "Centang persetujuan tata tertib untuk mengaktifkan tombol."
              : ""}
          </p>
        )}

        {isWaitingRoom && (
          <p className="text-[11px] text-center text-blue-600/80 dark:text-blue-400 leading-snug">
            Anda dapat mengisi token dan menyetujui tata tertib terlebih dahulu selagi menunggu waktu ujian dibuka.
          </p>
        )}
      </div>
    </div>
  );
}
