import { ChevronRight, BookOpen } from "lucide-react";
import type { Modul } from "@/features/master-data/modul/types/modul.type";

type RekapModulCardProps = {
  modul: Modul;
  onViewExams: () => void;
  actionLabel?: string;
};

export function RekapModulCard({
  modul,
  onViewExams,
  actionLabel = "Lihat Ujian",
}: RekapModulCardProps) {
  return (
    <div
      onClick={onViewExams}
      className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:border-blue-200 dark:hover:border-blue-900/60 transition-all duration-150 overflow-hidden cursor-pointer flex flex-col justify-between"
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Icon */}
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50 group-hover:scale-105 transition-transform">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0 pt-0.5">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {modul.name}
            </h3>
            {modul.description && (
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                {modul.description}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-0">
        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800 mb-4" />

        {/* Footer actions row */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewExams();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors active:scale-[0.97] cursor-pointer"
          >
            {actionLabel}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
