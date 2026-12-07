import { Users, BookOpen, ChevronRight, GraduationCap } from "lucide-react";
import type { Program } from "@/features/master-data/programs/types/program.type";

type RekapProgramCardProps = {
  program: Program;
  modulCount?: number;
  onClick: () => void;
};

export function RekapProgramCard({ program, modulCount, onClick }: RekapProgramCardProps) {
  const isActive =
    program.status?.toLowerCase() === "active" ||
    program.status?.toLowerCase() === "aktif";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:border-blue-200 dark:hover:border-blue-900/60 transition-all duration-150 overflow-hidden cursor-pointer active:scale-[0.985]"
    >
      <div className="p-5">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5" />
            </div>

            {/* Name + category */}
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {program.name}
              </h3>
              {program.learning_category?.name && (
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {program.learning_category.name}
                </p>
              )}
            </div>
          </div>

          {/* Chevron */}
          <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors shrink-0 mt-1" />
        </div>

        {/* Description */}
        {program.description && (
          <p className="text-[11.5px] text-slate-400 line-clamp-2 mb-4 leading-relaxed">
            {program.description}
          </p>
        )}

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800 mb-3" />

        {/* Stats row */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
            <BookOpen className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {modulCount ?? program.moduls_count ?? program.moduls?.length ?? 0}
            </span>
            <span>Modul</span>
          </div>

          <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {program.students_count ?? 0}
            </span>
            <span>Siswa terdaftar</span>
          </div>
        </div>

        {/* Status badge */}
        <div className="mt-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
              isActive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`}
            />
            {program.status || "Aktif"}
          </span>
        </div>
      </div>
    </button>
  );
}
