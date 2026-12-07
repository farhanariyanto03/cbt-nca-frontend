import { ArrowLeft, GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { StudentModul } from "../../types/student.types";

interface StudentExamHeaderProps {
  modul: Modul | StudentModul;
}

export function StudentExamHeader({ modul }: StudentExamHeaderProps) {
  const navigate = useNavigate();

  const title = (modul as Modul).name || (modul as StudentModul).title || "Modul";
  const category =
    (modul as Modul).program?.name ||
    (modul as StudentModul).category ||
    "Mata Pelajaran";
  const description =
    modul.description || "Modul pembelajaran dan bank soal CBT NATEXA.";

  const tentorsList = (modul as any).tentors || (modul as Modul).teachers;
  const profilesList = (modul as Modul).profiles;
  const instructor =
    tentorsList && tentorsList.length > 0
      ? tentorsList.map((t) => t.name).join(", ")
      : profilesList && profilesList.length > 0
      ? profilesList.map((p) => p.name).join(", ")
      : (modul as StudentModul).instructor || "Pengajar NATEXA";

  const totalExams =
    (modul as Modul).exams_count !== undefined
      ? (modul as Modul).exams_count ?? 0
      : (modul as StudentModul).totalExams ?? 0;

  return (
    <div className="space-y-4">
      {/* Breadcrumbs Navigation */}
      <Breadcrumb>
        <BreadcrumbList className="text-xs">
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/student/dashboard"
              onClick={(e) => {
                e.preventDefault();
                navigate("/student/dashboard");
              }}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Daftar Modul</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {category && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {category}
                </span>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-slate-800 dark:text-slate-200">
              {title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Module Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <GraduationCap className="h-3.5 w-3.5" />
                {category}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100">
              {title}
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Module Meta Badges */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Pengampu Modul
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {instructor}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Total Ujian Modul
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {totalExams} Ujian
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

