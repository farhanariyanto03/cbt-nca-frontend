import { Flag } from "lucide-react";
import type { StudentPracticeAnswerItem } from "../../types/practice.types";

interface PracticeQuestionNavigatorProps {
  answers: StudentPracticeAnswerItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onFinish: () => void;
  isFinishing?: boolean;
  isCompleted?: boolean;
}

export function PracticeQuestionNavigator({
  answers,
  activeIndex,
  onSelectIndex,
  onFinish,
  isFinishing = false,
  isCompleted = false,
}: PracticeQuestionNavigatorProps) {
  const total = answers.length;
  const answeredCount = answers.filter((a) => a.is_answered).length;
  const correctCount = answers.filter((a) => a.is_correct === true).length;
  const wrongCount = answers.filter(
    (a) => a.is_answered && a.is_correct === false
  ).length;
  const remainingCount = total - answeredCount;

  const currentScore =
    total > 0 ? Math.round((correctCount / total) * 100 * 10) / 10 : 0;
  const totalPoints = answers.reduce((sum, a) => sum + (a.points ?? 0), 0);

  return (
    <div className="space-y-4">
      {/* Navigator Box (Matches ExamQuestionGrid) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Daftar Nomor Soal
          </h3>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            {answeredCount} / {total} Terjawab
          </span>
        </div>

        {/* Number Buttons Grid */}
        <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
          {answers.map((ans, idx) => {
            const isCurrent = idx === activeIndex;
            const isAnswered = ans.is_answered;
            const isCorrect = ans.is_correct === true;
            const isWrong = isAnswered && ans.is_correct === false;

            const btnClasses = (() => {
              if (isCurrent) {
                return "bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600";
              }
              if (isAnswered) {
                if (isCorrect) {
                  return "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs";
                }
                if (isWrong) {
                  return "bg-rose-600 text-white hover:bg-rose-700 shadow-xs";
                }
              }
              return "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700";
            })();

            return (
              <button
                key={ans.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`relative flex h-10 w-full items-center justify-center rounded-xl text-xs font-bold transition-all cursor-pointer ${btnClasses}`}
              >
                {ans.question_number}
                {isCurrent && isCorrect && (
                  <span className="absolute bottom-1 h-1 w-3 rounded-full bg-emerald-300" />
                )}
                {isCurrent && isWrong && (
                  <span className="absolute bottom-1 h-1 w-3 rounded-full bg-rose-300" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend Indicator (Matches ExamQuestionGrid) */}
        <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-blue-600 ring-2 ring-blue-400/40" />
              <span>Sedang Dikerjakan</span>
            </div>
            <span className="font-bold text-blue-600 tabular-nums">
              No. {activeIndex + 1}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-emerald-600" />
              <span>Jawaban Benar</span>
            </div>
            <span className="font-bold text-emerald-600 tabular-nums">
              {correctCount}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-rose-600" />
              <span>Jawaban Salah</span>
            </div>
            <span className="font-bold text-rose-600 tabular-nums">
              {wrongCount}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded bg-slate-200 dark:bg-slate-800" />
              <span>Belum Terjawab</span>
            </div>
            <span className="font-bold text-slate-500 tabular-nums">
              {remainingCount}
            </span>
          </div>
        </div>

        {/* Real-time score & points indicator */}
        <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">Nilai Sementara:</span>
            <span className="text-sm font-black text-slate-900 dark:text-slate-100 tabular-nums">
              {currentScore}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500">Total Poin:</span>
            <span className="text-sm font-black text-blue-600 dark:text-blue-400 tabular-nums">
              {totalPoints.toLocaleString("id-ID")} Poin
            </span>
          </div>
        </div>

        {/* Selesaikan Latihan Button (Hanya jika sesi latihan belum selesai) */}
        {!isCompleted && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onFinish}
              disabled={isFinishing}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50 ${
                remainingCount === 0
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-400/40"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              <Flag className="h-4 w-4" />
              <span>
                {isFinishing
                  ? "Menyelesaikan..."
                  : "Selesaikan Latihan"}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
