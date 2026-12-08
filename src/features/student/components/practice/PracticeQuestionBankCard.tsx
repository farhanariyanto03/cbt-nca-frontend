import { useMemo } from "react";
import {
  BookOpen,
  Play,
  RotateCcw,
  Trophy,
  CheckCircle2,
  Layers,
  Lock,
  Star,
} from "lucide-react";
import {
  PRACTICE_DIFFICULTY_META,
  type PracticeDifficulty,
  type StudentPracticeQuestionBank,
} from "../../types/practice.types";

interface PracticeQuestionBankCardProps {
  bank: StudentPracticeQuestionBank;
  onStart: (
    bank: StudentPracticeQuestionBank,
    forceNew?: boolean,
    difficulty?: PracticeDifficulty
  ) => void;
  onResume?: (bank: StudentPracticeQuestionBank) => void;
  isLoading?: boolean;
}

export function PracticeQuestionBankCard({
  bank,
  onStart,
  onResume,
  isLoading = false,
}: PracticeQuestionBankCardProps) {
  const hasBestPoints =
    bank.best_points !== null && bank.best_points !== undefined;
  const coreStages = useMemo(
    () =>
      (bank.stages || []).filter(
        (s) => s.difficulty === "easy" || s.difficulty === "medium" || s.difficulty === "hard"
      ),
    [bank.stages]
  );

  const pointsBadgeColor = useMemo(() => {
    if (bank.best_points === null || bank.best_points === undefined) return "";
    if ((bank.best_score ?? 0) >= 80)
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    if ((bank.best_score ?? 0) >= 60)
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
    return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
  }, [bank.best_points, bank.best_score]);

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700/60">
      {/* Subtle background glow on hover */}
      <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-blue-500/5 blur-2xl transition-all duration-300 group-hover:scale-150 group-hover:bg-blue-500/10 pointer-events-none" />

      {/* Top Header: Category/Program Badge & Status */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            <Layers className="h-3.5 w-3.5" />
            <span className="truncate max-w-[160px]">
              {bank.category_name || bank.program_name || "Mata Pelajaran"}
            </span>
          </div>

          {bank.has_ongoing ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              Sedang Berjalan
            </span>
          ) : (bank.max_stars ?? 0) > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
              {bank.total_stars ?? 0}/{bank.max_stars}
            </span>
          ) : bank.completed_attempts > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              {bank.completed_attempts}x Selesai
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Baru
            </span>
          )}
        </div>

        {/* Modul Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
          {bank.name}
        </h3>

        {/* Program Subtitle */}
        {bank.program_name && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Program: <span className="font-medium text-slate-700 dark:text-slate-300">{bank.program_name}</span>
          </p>
        )}

        {/* 3-Stage Progression Strip (Mudah -> Sedang -> Sulit) */}
        {coreStages.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {coreStages.map((stage) => {
              const meta = PRACTICE_DIFFICULTY_META[stage.difficulty];
              const isEmpty = stage.total_questions === 0;
              const isLocked = !stage.is_unlocked || isEmpty;

              return (
                <button
                  key={stage.difficulty}
                  type="button"
                  disabled={isLocked || isLoading}
                  onClick={() => onStart(bank, false, stage.difficulty)}
                  title={
                    isEmpty
                      ? `Belum ada soal ${meta.shortLabel}`
                      : isLocked
                      ? `Lulus tahap sebelumnya (Min. ${bank.passing_score ?? 70}) untuk membuka`
                      : `Mulai Tahap ${meta.shortLabel} (${stage.total_questions} soal)`
                  }
                  className={`flex flex-col items-start justify-between rounded-2xl border p-2.5 text-left transition-all ${
                    isEmpty
                      ? "border-slate-100 bg-slate-50/50 opacity-45 cursor-not-allowed dark:border-slate-800/60 dark:bg-slate-800/20"
                      : isLocked
                      ? "border-slate-200/70 bg-slate-50/80 opacity-70 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/40"
                      : stage.is_passed
                      ? "border-emerald-200 bg-emerald-50/50 hover:border-emerald-400 cursor-pointer dark:border-emerald-900/60 dark:bg-emerald-950/25"
                      : "border-blue-200 bg-blue-50/40 hover:border-blue-400 cursor-pointer dark:border-blue-900/60 dark:bg-blue-950/25"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                      {meta.shortLabel}
                    </span>
                    {isEmpty ? null : isLocked ? (
                      <Lock className="h-3 w-3 text-slate-400 shrink-0" />
                    ) : stage.is_passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Play className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                    )}
                  </div>

                  <span className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {stage.total_questions} Soal
                  </span>

                  <div className="mt-1.5 flex items-center gap-0.5">
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        className={`h-3 w-3 ${
                          idx <= stage.stars
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Stats Row */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-slate-400" />
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                {bank.total_questions}
              </strong>{" "}
              Butir Soal
            </span>
          </div>

          {bank.total_question_banks && bank.total_question_banks > 1 && (
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-300">
              {bank.total_question_banks} Bank Soal
            </span>
          )}

          {hasBestPoints && (
            <div
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${pointsBadgeColor}`}
            >
              <Trophy className="h-3.5 w-3.5" />
              <span>
                Terbaik: {bank.best_score !== null ? `${bank.best_score} • ` : ""}
                {(bank.best_points ?? 0).toLocaleString("id-ID")} Poin
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
        {bank.has_ongoing ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => (onResume ? onResume(bank) : onStart(bank, false))}
              disabled={isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98] cursor-pointer disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>
                Lanjutkan
                {bank.ongoing_difficulty
                  ? ` (${PRACTICE_DIFFICULTY_META[bank.ongoing_difficulty]?.shortLabel})`
                  : ""}
              </span>
            </button>

            <button
              onClick={() => onStart(bank, true, bank.recommended_difficulty)}
              disabled={isLoading}
              title="Pilih tahap & mulai sesi latihan baru"
              className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-2.5 text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onStart(bank, false, bank.recommended_difficulty)}
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 px-4 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {bank.completed_attempts > 0 ? (
              <>
                <Play className="h-4 w-4" />
                <span>Pilih Tahap Latihan</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Mulai Tahap 1</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
