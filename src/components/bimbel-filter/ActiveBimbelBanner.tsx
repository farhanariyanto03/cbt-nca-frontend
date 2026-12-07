import { Building2, ArrowLeft, Users, GraduationCap } from "lucide-react";
import type { Bimbel } from "@/features/master-data/bimbel/types/bimbel.types";

interface ActiveBimbelBannerProps {
  bimbel: Bimbel;
  onReset: () => void;
}

export function ActiveBimbelBanner({ bimbel, onReset }: ActiveBimbelBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-white dark:from-blue-950/40 dark:via-indigo-950/20 dark:to-slate-900 p-4 shadow-xs">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20 overflow-hidden">
          <Building2 className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/80 px-2 py-0.5 rounded-md">
              Tenant Aktif
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              /{bimbel.slug}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
            {bimbel.name}
          </h3>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {/* Quick metrics */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-800/60 px-3 py-1.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-blue-500" />
            <span>
              {bimbel.students_count ?? 0}/{bimbel.max_students} Siswa
            </span>
          </div>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <div className="flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-500" />
            <span>
              {bimbel.tentors_count ?? bimbel.teachers_count ?? 0}/{bimbel.max_tentors ?? bimbel.max_teachers} Tentor
            </span>
          </div>
        </div>

        {/* Change Bimbel Button */}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-700/80 hover:border-slate-400 transition cursor-pointer active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ganti Bimbel</span>
        </button>
      </div>
    </div>
  );
}
