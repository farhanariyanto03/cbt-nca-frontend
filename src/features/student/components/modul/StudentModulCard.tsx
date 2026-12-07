import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { StudentModul } from "../../types/student.types";

interface StudentModulCardProps {
  modul: Modul | StudentModul;
}

export function StudentModulCard({ modul }: StudentModulCardProps) {
  const navigate = useNavigate();

  const handleOpenModul = () => {
    navigate(`/student/modul/${modul.id}`);
  };

  const title = (modul as Modul).name || (modul as StudentModul).title || "Modul";
  const programName =
    (modul as Modul).program?.name ||
    (modul as StudentModul).category ||
    "Mata Pelajaran";
  const description =
    modul.description || "Modul pembelajaran dan latihan soal CBT NATEXA.";

  // Resolve instructors from tentors or profiles array
  const tentorsList = (modul as any).tentors || (modul as Modul).teachers;
  const profilesList = (modul as Modul).profiles;
  const instructor =
    tentorsList && tentorsList.length > 0
      ? tentorsList.map((t) => t.name).join(", ")
      : profilesList && profilesList.length > 0
      ? profilesList.map((p) => p.name).join(", ")
      : (modul as StudentModul).instructor || "Pengajar NATEXA";

  const progressPercentage = (modul as StudentModul).progressPercentage ?? 0;
  const status = (modul as Modul).status;
  const isActive =
    status !== undefined
      ? status.toLowerCase() === "active" || status.toLowerCase() === "aktif"
      : true;

  return (
    <div
      onClick={handleOpenModul}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_12px_32px_rgba(37,99,235,0.08)] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)] cursor-pointer"
    >
      <div>
        {/* Header: Program Name Tag & Status Badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 truncate max-w-[220px]">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{programName}</span>
            </span>
          </div>

          {isActive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20 shrink-0">
              <CheckCircle2 className="h-3 w-3" />
              Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400 shrink-0">
              Nonaktif
            </span>
          )}
        </div>

        {/* Title & Description */}
        <div className="mt-3">
          <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400 line-clamp-1">
            {title}
          </h3>
          <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 dark:text-slate-400 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Instructor */}
        <div className="mt-3.5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300 shrink-0">
            <UserCheck className="h-3.5 w-3.5" />
          </div>
          <span className="truncate font-medium">{instructor}</span>
        </div>
      </div>

      {/* Progress & Stats Footer */}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        {/* Progress Bar (if available) */}
        {progressPercentage > 0 && (
          <div className="mb-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Progres Pembelajaran
              </span>
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {progressPercentage}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Exam Count Badges + View Action */}
        <div className="flex items-center justify-end">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition-all group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
            <span>Lihat Modul</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
