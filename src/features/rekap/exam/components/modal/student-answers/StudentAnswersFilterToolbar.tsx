import { CheckCircle2, XCircle } from "lucide-react";
import { FILTER_BUTTON_STYLES } from "./studentAnswersStyles";

export type FilterType = "all" | "correct" | "incorrect" | "essay";

interface StudentAnswersFilterToolbarProps {
  filterType: FilterType;
  onFilterChange: (type: FilterType) => void;
  stats: {
    correct: number;
    incorrect: number;
    essay: number;
    totalQuestions: number;
  };
  filteredCount: number;
  totalCount: number;
}

export function StudentAnswersFilterToolbar({
  filterType,
  onFilterChange,
  stats,
  filteredCount,
  totalCount,
}: StudentAnswersFilterToolbarProps) {
  return (
    <div className="px-3.5 sm:px-6 py-2.5 sm:py-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 bg-white dark:bg-slate-900 shrink-0">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5 sm:pb-0">
        <button
          type="button"
          onClick={() => onFilterChange("all")}
          className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filterType === "all"
              ? FILTER_BUTTON_STYLES.all.active
              : FILTER_BUTTON_STYLES.all.inactive
          }`}
        >
          Semua Soal ({stats.totalQuestions})
        </button>

        <button
          type="button"
          onClick={() => onFilterChange("correct")}
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filterType === "correct"
              ? FILTER_BUTTON_STYLES.correct.active
              : FILTER_BUTTON_STYLES.correct.inactive
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          Benar ({stats.correct})
        </button>

        <button
          type="button"
          onClick={() => onFilterChange("incorrect")}
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filterType === "incorrect"
              ? FILTER_BUTTON_STYLES.incorrect.active
              : FILTER_BUTTON_STYLES.incorrect.inactive
          }`}
        >
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          Salah ({stats.incorrect})
        </button>

        {stats.essay > 0 && (
          <button
            type="button"
            onClick={() => onFilterChange("essay")}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filterType === "essay"
                ? FILTER_BUTTON_STYLES.essay.active
                : FILTER_BUTTON_STYLES.essay.inactive
            }`}
          >
            Essay ({stats.essay})
          </button>
        )}
      </div>

      <span className="text-[11px] text-slate-400 shrink-0">
        Menampilkan {filteredCount} dari {totalCount} butir soal
      </span>
    </div>
  );
}
