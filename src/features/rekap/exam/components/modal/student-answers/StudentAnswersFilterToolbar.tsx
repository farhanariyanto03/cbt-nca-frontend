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
    <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => onFilterChange("all")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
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
          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filterType === "correct"
              ? FILTER_BUTTON_STYLES.correct.active
              : FILTER_BUTTON_STYLES.correct.inactive
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Benar ({stats.correct})
        </button>

        <button
          type="button"
          onClick={() => onFilterChange("incorrect")}
          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            filterType === "incorrect"
              ? FILTER_BUTTON_STYLES.incorrect.active
              : FILTER_BUTTON_STYLES.incorrect.inactive
          }`}
        >
          <XCircle className="h-3.5 w-3.5" />
          Salah ({stats.incorrect})
        </button>

        {stats.essay > 0 && (
          <button
            type="button"
            onClick={() => onFilterChange("essay")}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filterType === "essay"
                ? FILTER_BUTTON_STYLES.essay.active
                : FILTER_BUTTON_STYLES.essay.inactive
            }`}
          >
            Essay ({stats.essay})
          </button>
        )}
      </div>

      <span className="text-[11px] text-slate-400">
        Menampilkan {filteredCount} dari {totalCount} butir soal
      </span>
    </div>
  );
}
