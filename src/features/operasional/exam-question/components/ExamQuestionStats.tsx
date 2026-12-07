import { BookOpen, CheckCircle2, FileQuestion, Scale, AlertCircle } from "lucide-react";
import type { AvailableQuestionBank } from "../types/exam-question.types";
import type { Question } from "@/features/operasional/question-bank/types/question.types";
import { calculateTotalWeight } from "../utils/weight.utils";

type ExamQuestionStatsProps = {
  banks: AvailableQuestionBank[];
  selectedQuestionIds?: Set<string>;
  weights?: Record<string, number>;
};

export function ExamQuestionStats({
  banks,
  selectedQuestionIds,
  weights = {},
}: ExamQuestionStatsProps) {
  const totalBanks = banks.length;

  const totalQuestions = banks.reduce(
    (acc: number, b: AvailableQuestionBank) => acc + (b.questions?.length ?? b.questions_count ?? 0),
    0
  );

  // If live selectedQuestionIds is provided, use it. Otherwise fallback to bank.is_selected
  const liveSelectedCount = selectedQuestionIds
    ? selectedQuestionIds.size
    : banks.reduce(
        (acc: number, b: AvailableQuestionBank) =>
          acc +
          (b.is_selected
            ? b.selected_questions_count ?? b.questions_count ?? b.questions?.length ?? 0
            : 0),
        0
      );

  const liveSelectedBanks = selectedQuestionIds
    ? banks.filter((b: AvailableQuestionBank) =>
        b.questions?.some((q: Question) => selectedQuestionIds.has(q.id))
      ).length
    : banks.filter((b: AvailableQuestionBank) => b.is_selected).length;

  // Compute Total Weight
  const totalWeight = selectedQuestionIds
    ? calculateTotalWeight(selectedQuestionIds, weights)
    : 0;

  const isExact100 = totalWeight === 100;
  const isOver100 = totalWeight > 100;
  const isUnder100 = totalWeight < 100 && liveSelectedCount > 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Bank Soal */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Total Bank Soal
          </p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {totalBanks}
          </p>
        </div>
      </div>

      {/* Bank Soal Terpilih */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Bank Digunakan
          </p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {liveSelectedBanks}{" "}
            <span className="text-xs font-normal text-slate-400">/ {totalBanks}</span>
          </p>
        </div>
      </div>

      {/* Total Soal Terpilih */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-100 dark:border-indigo-900/50">
          <FileQuestion className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Soal Terpilih
          </p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {liveSelectedCount}{" "}
            <span className="text-xs font-normal text-slate-400">/ {totalQuestions}</span>
          </p>
        </div>
      </div>

      {/* Total Akumulasi Bobot (Target: 100 Poin) */}
      <div
        className={`flex flex-col justify-between p-4 rounded-2xl border shadow-xs transition ${
          isExact100
            ? "border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/30 ring-1 ring-emerald-500/20"
            : isOver100
            ? "border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/30"
            : isUnder100
            ? "border-amber-300 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/30"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 border ${
                isExact100
                  ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 border-emerald-200"
                  : isOver100
                  ? "bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 border-rose-200"
                  : isUnder100
                  ? "bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 border-amber-200"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200"
              }`}
            >
              <Scale className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Total Bobot Ujian
              </p>
              <div className="flex items-baseline gap-1.5">
                <p
                  className={`text-lg font-black ${
                    isExact100
                      ? "text-emerald-700 dark:text-emerald-300"
                      : isOver100
                      ? "text-rose-700 dark:text-rose-300"
                      : isUnder100
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {totalWeight}
                </p>
                <span className="text-xs font-semibold text-slate-400">/ 100</span>
              </div>
            </div>
          </div>

          {/* Status Pill */}
          <div className="shrink-0">
            {isExact100 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Pas 100
              </span>
            ) : isOver100 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-900/80 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:text-rose-200">
                <AlertCircle className="h-3 w-3 text-rose-600" />
                Lebih +{Number((totalWeight - 100).toFixed(2))}
              </span>
            ) : isUnder100 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-900/80 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                <AlertCircle className="h-3 w-3 text-amber-600" />
                Kurang {Number((100 - totalWeight).toFixed(2))}
              </span>
            ) : (
              <span className="text-[10.5px] text-slate-400 font-medium">Target: 100</span>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isExact100
                ? "bg-emerald-500"
                : isOver100
                ? "bg-rose-500"
                : isUnder100
                ? "bg-amber-500"
                : "bg-slate-300 dark:bg-slate-600"
            }`}
            style={{ width: `${Math.min(100, (totalWeight / 100) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}


