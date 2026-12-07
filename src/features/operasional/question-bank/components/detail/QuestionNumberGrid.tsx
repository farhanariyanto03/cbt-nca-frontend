import { Hash } from "lucide-react";
import type { Question } from "../../types/question.types";
import {
  QUESTION_TYPE_META,
  type QuestionTypeMetaKey,
} from "../../constants/question.constants";

type QuestionNumberGridProps = {
  questions: Question[];
  activeIndex: number;
  onSelect: (index: number) => void;
};

export function QuestionNumberGrid({
  questions,
  activeIndex,
  onSelect,
}: QuestionNumberGridProps) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-blue-500" />
          <span className="text-[12px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Navigasi Soal
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">
          {questions.length} Soal
        </span>
      </div>

      {/* Number grid */}
      <div className="p-3">
        <div className="grid grid-cols-5 gap-1.5">
          {questions.map((q, idx) => {
            const isActive = idx === activeIndex;
            const meta =
              QUESTION_TYPE_META[q.question_type as QuestionTypeMetaKey] ||
              QUESTION_TYPE_META.multiple_choice;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelect(idx)}
                className={`relative flex h-9 w-full items-center justify-center rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer
                  ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-105"
                      : "bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-400 dark:hover:border-blue-800"
                  }`}
                title={`Soal ${idx + 1} - ${meta.label}`}
              >
                {idx + 1}
                {/* Type indicator dot */}
                <span
                  className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border ${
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
      <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-x-2 gap-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            PG
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-500 shrink-0" />
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            PG Kompleks
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-teal-500 shrink-0" />
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            Matriks
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            Essay
          </span>
        </div>
      </div>
    </div>
  );
}
