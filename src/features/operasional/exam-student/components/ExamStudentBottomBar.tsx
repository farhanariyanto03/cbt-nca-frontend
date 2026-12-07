import { Check, RotateCcw, Loader2, Users } from "lucide-react";

type ExamStudentBottomBarProps = {
  selectedCount: number;
  totalStudents: number;
  isSaving: boolean;
  onReset: () => void;
  onSave: () => void;
};

export function ExamStudentBottomBar({
  selectedCount,
  totalStudents,
  isSaving,
  onReset,
  onSave,
}: ExamStudentBottomBarProps) {
  const percentage =
    totalStudents > 0 ? Math.round((selectedCount / totalStudents) * 100) : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center p-4 bg-linear-to-t from-slate-900/10 dark:from-black/40 via-transparent to-transparent pointer-events-none">
      <div className="pointer-events-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-5 py-3.5 shadow-xl max-w-4xl w-full">
        {/* Left: Selection Counter Summary */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {selectedCount} dari {totalStudents} Siswa Dipilih
              </span>
              <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/80 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:text-blue-200">
                {percentage}%
              </span>
            </div>
            <p className="text-[11.5px] text-slate-400">
              Siswa terpilih akan mendapatkan izin akses pengerjaan ujian
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onReset}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-500 active:scale-[0.98] shadow-md shadow-blue-500/20 disabled:opacity-60 transition cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Simpan Akses Siswa
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
