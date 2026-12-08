import {
  Trophy,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Star,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PRACTICE_DIFFICULTY_META,
  type StudentPracticeSessionDetail,
} from "../../types/practice.types";

interface PracticeFinishModalProps {
  session: StudentPracticeSessionDetail;
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
  onNextStage?: () => void;
  onBackToList: () => void;
}

export function PracticeFinishModal({
  session,
  isOpen,
  onClose,
  onRetry,
  onNextStage,
  onBackToList,
}: PracticeFinishModalProps) {
  const score = session.score;
  const points = session.points ?? 0;
  const total = session.total_questions;
  const correct = session.correct_count;
  const wrong = session.wrong_count;
  const passingScore = session.passing_score ?? 70;
  const isPassed = session.is_passed ?? score >= passingScore;
  const stars =
    session.stars ??
    (score >= 100 ? 3 : score >= 81 ? 2 : score >= passingScore ? 1 : 0);

  const diffKey = session.difficulty || session.practice.difficulty || "easy";
  const stageMeta = PRACTICE_DIFFICULTY_META[diffKey] || PRACTICE_DIFFICULTY_META.easy;
  const nextMeta = session.next_difficulty
    ? PRACTICE_DIFFICULTY_META[session.next_difficulty]
    : null;

  let scoreTitle = "Luar Biasa!";
  let scoreDesc = "Pemahaman materi Anda sangat mendalam. Pertahankan prestasimu!";
  let scoreBg = "from-emerald-500/20 to-teal-500/20 border-emerald-500/30";
  let scoreText = "text-emerald-600 dark:text-emerald-400";

  if (!isPassed) {
    scoreTitle = "Belum Lulus Tahap Ini";
    scoreDesc = `Raih minimal skor ${passingScore} untuk membuka tahapan berikutnya. Pelajari pembahasan lalu coba lagi!`;
    scoreBg = "from-rose-500/20 to-orange-500/20 border-rose-500/30";
    scoreText = "text-rose-600 dark:text-rose-400";
  } else if (score < 81) {
    scoreTitle = "Tahap Berhasil Lulus!";
    scoreDesc = "Anda berhasil menembus batas kelulusan tahap ini dan membuka level selanjutnya!";
    scoreBg = "from-blue-500/20 to-indigo-500/20 border-blue-500/30";
    scoreText = "text-blue-600 dark:text-blue-400";
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-lg sm:max-w-lg p-5 sm:p-8 rounded-3xl max-h-[90vh] overflow-y-auto"
        showCloseButton={true}
      >
        <div className="text-center">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50 text-blue-600 shadow-md dark:bg-blue-950/50 dark:text-blue-400 mb-3">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="mb-2 flex items-center justify-center gap-1.5">
            <span
              className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${stageMeta.badgeClass}`}
            >
              {stageMeta.label}
            </span>
          </div>

          {/* 3-Star Mastery Display */}
          <div className="my-2 flex items-center justify-center gap-2">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`h-7 w-7 transition-transform ${
                  idx <= stars
                    ? "fill-amber-400 text-amber-500 scale-110 drop-shadow-xs"
                    : "text-slate-200 dark:text-slate-700"
                }`}
              />
            ))}
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
            {scoreTitle}
          </DialogTitle>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {scoreDesc}
          </p>

          {/* Big Score & Points Card */}
          <div
            className={`mt-5 rounded-3xl border bg-gradient-to-br p-6 ${scoreBg}`}
          >
            <div className="grid grid-cols-2 gap-4 items-center">
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                  Nilai Akhir
                </p>
                <div className="mt-1 flex items-baseline justify-center gap-1">
                  <span className={`text-4xl font-black tracking-tight ${scoreText}`}>
                    {score}
                  </span>
                  <span className="text-sm font-bold text-slate-400">/ 100</span>
                </div>
              </div>
              <div className="border-l border-slate-200/60 dark:border-slate-700/60 pl-4">
                <p className="text-[11px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                  Total Poin
                </p>
                <div className="mt-1 flex items-baseline justify-center gap-1">
                  <span className="text-3xl font-black tracking-tight text-blue-600 dark:text-blue-400">
                    {points.toLocaleString("id-ID")}
                  </span>
                  <span className="text-xs font-bold text-slate-400">Poin</span>
                </div>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-200/50 dark:border-slate-700/50 pt-4">
              <div>
                <p className="text-[11px] text-slate-400">Total Soal</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {total}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> Benar
                </p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {correct}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1">
                  <XCircle className="h-3 w-3" /> Salah
                </p>
                <p className="text-sm font-bold text-rose-600 dark:text-rose-400">
                  {wrong}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-2.5">
            {isPassed && nextMeta && onNextStage && (
              <button
                onClick={onNextStage}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 px-4 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] cursor-pointer"
              >
                <span>Lanjut ke {nextMeta.label}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-xs sm:text-sm font-bold transition-all active:scale-[0.98] cursor-pointer ${
                isPassed && nextMeta && onNextStage
                  ? "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Review Semua Pembahasan</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-2.5 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Ulangi Tahap Ini</span>
              </button>

              <button
                onClick={onBackToList}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white py-2.5 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <span>Daftar Latihan</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
