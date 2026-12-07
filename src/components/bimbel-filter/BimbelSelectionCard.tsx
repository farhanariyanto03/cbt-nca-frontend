import { Building2, Users, GraduationCap, FolderKanban, ChevronRight, MapPin } from "lucide-react";
import type { Bimbel } from "@/features/master-data/bimbel/types/bimbel.types";

interface BimbelSelectionCardProps {
  bimbel: Bimbel;
  onSelect: (bimbel: Bimbel) => void;
}

export function BimbelSelectionCard({ bimbel, onSelect }: BimbelSelectionCardProps) {
  const isActive = bimbel.status?.toLowerCase() === "active";

  return (
    <button
      type="button"
      onClick={() => onSelect(bimbel)}
      className="group w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 overflow-hidden cursor-pointer active:scale-[0.985] flex flex-col justify-between"
    >
      <div className="p-5 w-full">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-950/60 dark:to-indigo-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/60 overflow-hidden shadow-xs">
              <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {bimbel.name}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
                /{bimbel.slug}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
              isActive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-amber-500"}`}
            />
            {isActive ? "Aktif" : bimbel.status}
          </span>
        </div>

        {/* Address */}
        {bimbel.address ? (
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-3.5 flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
            <span className="truncate">{bimbel.address}</span>
          </p>
        ) : (
          <p className="text-[11.5px] text-slate-400 italic mb-3.5">
            Belum ada alamat kantor tercatat
          </p>
        )}

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800 mb-3.5" />

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/50 p-2 border border-slate-100/80 dark:border-slate-800">
            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10.5px]">
              <Users className="h-3 w-3 text-blue-500" />
              <span>Siswa</span>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 block font-mono">
              {bimbel.students_count ?? 0}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/50 p-2 border border-slate-100/80 dark:border-slate-800">
            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10.5px]">
              <GraduationCap className="h-3 w-3 text-indigo-500" />
              <span>Tentor</span>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 block font-mono">
              {bimbel.tentors_count ?? bimbel.teachers_count ?? 0}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-800/50 p-2 border border-slate-100/80 dark:border-slate-800">
            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10.5px]">
              <FolderKanban className="h-3 w-3 text-emerald-500" />
              <span>Program</span>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 block font-mono">
              {bimbel.programs_count ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Footer / Call to action */}
      <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:bg-blue-50/50 dark:group-hover:bg-blue-950/30 transition-colors w-full">
        <span>Kelola Data Bimbel Ini</span>
        <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
      </div>
    </button>
  );
}
