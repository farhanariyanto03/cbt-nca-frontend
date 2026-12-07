import { Users, UserCheck, UserX } from "lucide-react";

type ExamStudentStatsProps = {
  totalStudents: number;
  selectedCount: number;
};

export function ExamStudentStats({
  totalStudents,
  selectedCount,
}: ExamStudentStatsProps) {
  const unselectedCount = Math.max(0, totalStudents - selectedCount);
  const selectedPercentage =
    totalStudents > 0 ? Math.round((selectedCount / totalStudents) * 100) : 0;
  const unselectedPercentage =
    totalStudents > 0 ? 100 - selectedPercentage : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Total Siswa Terdaftar di Program */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Total Siswa di Program
          </p>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {totalStudents} <span className="text-xs font-normal text-slate-400">Siswa</span>
          </p>
        </div>
      </div>

      {/* Siswa Diberi Akses */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 shrink-0 border border-emerald-200 dark:border-emerald-800">
          <UserCheck className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
              Diberi Akses Ujian
            </p>
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              {selectedPercentage}%
            </span>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {selectedCount}{" "}
            <span className="text-xs font-normal text-slate-400">/ {totalStudents}</span>
          </p>
        </div>
      </div>

      {/* Siswa Belum Diberi Akses */}
      <div className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 border border-slate-200 dark:border-slate-700">
          <UserX className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Belum Diberi Akses
            </p>
            <span className="text-[11px] font-medium text-slate-400">
              {unselectedPercentage}%
            </span>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {unselectedCount}{" "}
            <span className="text-xs font-normal text-slate-400">/ {totalStudents}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
