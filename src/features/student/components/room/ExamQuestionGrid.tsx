import type { ProcessedQuestion } from "../../types/room.types";

interface ExamQuestionGridProps {
  questions: ProcessedQuestion[];
  activeIndex: number;
  userAnswers: Record<string, string>;
  doubtfulMap: Record<string, boolean>;
  answeredCount: number;
  doubtfulCount: number;
  remainingCount: number;
  onSelectIndex: (index: number) => void;
}

export function ExamQuestionGrid({
  questions,
  activeIndex,
  userAnswers,
  doubtfulMap,
  answeredCount,
  doubtfulCount,
  remainingCount,
  onSelectIndex,
}: ExamQuestionGridProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Daftar Nomor Soal
        </h3>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
          {answeredCount} / {questions.length} Terjawab
        </span>
      </div>

      {/* Number Buttons Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
        {questions.map((q, idx) => {
          const isCurrent = idx === activeIndex;
          const answerVal = userAnswers[q.id];
          const isAnswered = (() => {
            if (!answerVal) return false;
            if (q.questionType === "essay") {
              return (
                answerVal.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() !== "" ||
                answerVal.includes("<img") ||
                answerVal.includes("<table")
              );
            }
            if (q.questionType === "multiple_choice_complex") {
              try {
                const arr = JSON.parse(answerVal);
                return Array.isArray(arr) && arr.length > 0;
              } catch {
                return answerVal.trim() !== "";
              }
            }
            if (q.questionType === "matrix") {
              if (!answerVal || answerVal.trim() === "") return false;
              try {
                const obj = JSON.parse(answerVal);
                return (
                  typeof obj === "object" &&
                  obj !== null &&
                  Object.keys(obj).length > 0
                );
              } catch {
                return answerVal.trim() !== "";
              }
            }
            return answerVal.trim() !== "";
          })();
          const isDoubtful = Boolean(doubtfulMap[q.id]);

          const btnClasses = (() => {
            if (isCurrent) {
              return "bg-blue-600 text-white font-bold shadow-sm ring-2 ring-blue-600";
            }
            if (isDoubtful) {
              return "bg-amber-500 text-white hover:bg-amber-600 shadow-xs";
            }
            if (isAnswered) {
              return "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs";
            }
            return "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700";
          })();

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={`relative flex h-10 w-full items-center justify-center rounded-xl text-xs font-bold transition-all cursor-pointer ${btnClasses}`}
            >
              {q.number}
              {isCurrent && isAnswered && !isDoubtful && (
                <span className="absolute bottom-1 h-1 w-3 rounded-full bg-emerald-300" />
              )}
              {isCurrent && isDoubtful && (
                <span className="absolute bottom-1 h-1 w-3 rounded-full bg-amber-300" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend Indicator */}
      <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-blue-600 ring-2 ring-blue-400/40" />
            <span>Sedang Dikerjakan</span>
          </div>
          <span className="font-bold text-blue-600 tabular-nums">
            No. {questions[activeIndex]?.number ?? activeIndex + 1}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-emerald-600" />
            <span>Sudah Terjawab</span>
          </div>
          <span className="font-bold text-emerald-600 tabular-nums">
            {answeredCount}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-amber-500" />
            <span>Ragu-ragu</span>
          </div>
          <span className="font-bold text-amber-600 tabular-nums">
            {doubtfulCount}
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
    </div>
  );
}
