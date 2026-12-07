import { ChevronRight, BookOpen, Plus } from "lucide-react";
import type { Modul } from "@/features/master-data/modul/types/modul.type";

type ExamModulCardProps = {
  modul: Modul;
  examCount?: number;
  onViewExams: () => void;
  onCreateExam?: () => void;
  canCreate?: boolean;
  index?: number;
};

export function ExamModulCard({
  modul,
  onViewExams,
  onCreateExam,
  canCreate = false,
}: ExamModulCardProps) {

  return (
    <div
      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-150 overflow-hidden"
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Icon */}
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0 pt-0.5">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {modul.name}
            </h3>
            {modul.description && (
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                {modul.description}
              </p>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800 my-3" />

        {/* Footer actions row */}
        <div className="flex items-center justify-end gap-2">
          <div className="flex items-center gap-2">
            {/* Quick create */}
            {canCreate && onCreateExam && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCreateExam();
                }}
                title="Buat Ujian Baru"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Buat
              </button>
            )}

            {/* View exams button */}
            <button
              type="button"
              onClick={onViewExams}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors active:scale-[0.97] cursor-pointer"
            >
              Lihat Ujian
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
