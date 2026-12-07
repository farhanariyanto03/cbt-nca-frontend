import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import {
  RotateCcw,
  CheckCircle2,
  Layers,
  Calculator,
} from "lucide-react";

type ExamQuestionToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  selectedFilter: string;
  onFilterChange: (filter: string) => void;
  isAuto100: boolean;
  onToggleAuto100: () => void;
  hasSelectedQuestions: boolean;
  onResetSelection: () => void;
  onSelectAllQuestions: () => void;
  expandAllState: boolean;
  onToggleExpandAll: () => void;
};

export function ExamQuestionToolbar({
  search,
  onSearchChange,
  selectedFilter,
  onFilterChange,
  isAuto100,
  onToggleAuto100,
  hasSelectedQuestions,
  onResetSelection,
  onSelectAllQuestions,
  expandAllState,
  onToggleExpandAll,
}: ExamQuestionToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Search & Filter Buttons */}
      <div className="flex flex-wrap items-center gap-3 flex-1">
        {/* Search Box */}
        <div className="min-w-[240px] flex-1">
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Cari bank soal, konten soal, atau kesulitan (mudah/sedang/sulit)..."
          />
        </div>

        {/* Filter Selection */}
        <div className="flex max-w-sm items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl shadow-2xs">
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedFilter === "all"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Semua Bank
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("selected")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedFilter === "selected"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Terpilih
          </button>
          <button
            type="button"
            onClick={() => onFilterChange("unselected")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedFilter === "unselected"
                ? "bg-slate-600 text-white"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            Belum Terpilih
          </button>
        </div>
      </div>

      {/* Actions Group: Auto 100 Toggle / Select All / Expand All */}
      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
        {/* Auto 100 Mode Toggle */}
        <button
          type="button"
          onClick={onToggleAuto100}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer shadow-2xs ${
            isAuto100
              ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50"
          }`}
        >
          <Calculator className="h-3.5 w-3.5 text-amber-500" />
          <span>Otomatis Pas 100:</span>
          <span
            className={`font-bold ${
              isAuto100 ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"
            }`}
          >
            {isAuto100 ? "Aktif" : "Manual"}
          </span>
        </button>

        {/* Select / Reset All Questions */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={hasSelectedQuestions ? onResetSelection : onSelectAllQuestions}
          className="h-8.5 text-xs font-medium rounded-xl border-slate-200 dark:border-slate-800 cursor-pointer"
        >
          {hasSelectedQuestions ? (
            <>
              <RotateCcw className="h-3.5 w-3.5 text-rose-500 mr-1" />
              Reset Pilihan
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mr-1" />
              Pilih Semua Soal
            </>
          )}
        </Button>

        {/* Expand / Collapse All Toggle */}
        <button
          type="button"
          onClick={onToggleExpandAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer shadow-2xs"
        >
          <Layers className="h-3.5 w-3.5 text-blue-500" />
          {expandAllState ? "Tutup Semua Soal" : "Buka Semua Soal"}
        </button>
      </div>
    </div>
  );
}
