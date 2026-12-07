import { Scale, Check, Save, Loader2, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";

type ExamQuestionBottomBarProps = {
  selectedCount: number;
  totalWeight: number;
  isSaving: boolean;
  onDistributeEvenly: () => void;
  onSetAllWeights: (weight: number) => void;
  onSave: () => void;
};

export function ExamQuestionBottomBar({
  selectedCount,
  totalWeight,
  isSaving,
  onDistributeEvenly,
  onSave,
}: ExamQuestionBottomBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-8 z-40 animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-[0_10px_30px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-slate-900/5 dark:ring-white/10">
        {/* Left Summary */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/80 font-bold text-xs shrink-0">
            {selectedCount}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {selectedCount} Butir Soal Terpilih
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Scale className="h-3 w-3 text-amber-500 dark:text-amber-400" />
              Total Bobot:{" "}
              <strong
                className={`font-black ${
                  totalWeight === 100
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {totalWeight}
              </strong>{" "}
              / 100 Poin
              {totalWeight === 100 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  <Check className="h-3 w-3" />
                  (Pas)
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* Quick Balance Button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDistributeEvenly}
            title="Sesuaikan bobot seluruh soal agar totalnya persis 100 poin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 transition cursor-pointer border border-blue-200 dark:border-blue-800/80 shadow-2xs"
          >
            <Calculator className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
            Paskan Total ke 100
          </button>

        </div>

        <div className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-slate-800" />

        {/* Save Button */}
        <Button
          type="button"
          disabled={isSaving}
          onClick={onSave}
          className="w-full sm:w-auto h-9 gap-2 rounded-xl text-white bg-blue-600 hover:bg-blue-500 px-4 text-xs font-semibold shadow-xs active:scale-[0.98] disabled:opacity-70 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Simpan Perubahan</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
