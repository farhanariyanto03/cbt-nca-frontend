import { Hash } from "lucide-react";
import type { ExamQuestionItem } from "../../types/exam.type";
import {
  QUESTION_TYPE_META,
  type QuestionTypeMetaKey,
} from "@/features/operasional/question-bank/constants/question.constants";

type ExamQuestionNumberGridProps = {
  questions: ExamQuestionItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

export function ExamQuestionNumberGrid({
  questions,
  activeIndex,
  onSelect,
}: ExamQuestionNumberGridProps) {
  const pgCount = questions.filter(
    (q: ExamQuestionItem) => q.question.question_type === "multiple_choice"
  ).length;
  const pgkCount = questions.filter(
    (q: ExamQuestionItem) => q.question.question_type === "multiple_choice_complex"
  ).length;
  const matrixCount = questions.filter(
    (q: ExamQuestionItem) => q.question.question_type === "matrix"
  ).length;
  const essayCount = questions.filter(
    (q: ExamQuestionItem) => q.question.question_type === "essay"
  ).length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-blue-500" />
          <span className="text-[12px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Daftar Soal
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          {questions.length} Soal
        </span>
      </div>

      {/* Number grid */}
      <div className="p-3">
        <div className="grid grid-cols-5 gap-1.5 max-h-[360px] overflow-y-auto pr-1">
          {questions.map((item, idx) => {
            const isActive = idx === activeIndex;
            const meta =
              QUESTION_TYPE_META[
                item.question.question_type as QuestionTypeMetaKey
              ] || QUESTION_TYPE_META.multiple_choice;
            const qNum = item.question_number ?? idx + 1;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(idx)}
                className={`relative flex flex-col h-11 w-full items-center justify-center rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer
                  ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-105"
                      : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-400 dark:hover:border-blue-800"
                  }`}
                title={`Soal ${qNum} (${meta.label}) - Bobot: ${item.weight}`}
              >
                <span>{qNum}</span>
                <span
                  className={`text-[9px] font-normal leading-none mt-0.5 ${
                    isActive ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {item.weight}pt
                </span>
                {/* Type indicator dot */}
                <span
                  className={`absolute top-1 right-1 h-2 w-2 rounded-full border ${
                    isActive
                      ? "border-white"
                      : "border-white dark:border-slate-900"
                  } ${meta.dotColor}`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
          <span className="truncate">PG ({pgCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-500 shrink-0" />
          <span className="truncate">PGK ({pgkCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-teal-500 shrink-0" />
          <span className="truncate">Matriks ({matrixCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
          <span className="truncate">Essay ({essayCount})</span>
        </div>
      </div>
    </div>
  );
}
