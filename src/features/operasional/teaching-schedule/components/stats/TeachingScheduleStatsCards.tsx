import { Calendar, Clock, PlayCircle, CheckCircle2 } from "lucide-react";
import type { TeachingScheduleStats } from "../../types/teaching-schedule.types";

interface TeachingScheduleStatsCardsProps {
  stats?: TeachingScheduleStats | null;
  isLoading?: boolean;
}

export function TeachingScheduleStatsCards({
  stats,
  isLoading = false,
}: TeachingScheduleStatsCardsProps) {
  const total = stats?.total_sessions ?? 0;
  const scheduled = stats?.scheduled_sessions ?? 0;
  const ongoing = stats?.ongoing_sessions ?? 0;
  const completed = stats?.completed_sessions ?? 0;
  const totalTentors = stats?.total_tentors ?? 0;
  const totalPrograms = stats?.total_programs ?? 0;
  const totalGroups = stats?.total_groups ?? 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sesi */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-100 dark:border-blue-950/60 bg-linear-to-br from-blue-500/10 via-blue-500/5 to-transparent p-4 sm:p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold tracking-wider text-blue-700 dark:text-blue-400 uppercase">
                Total Sesi Mengajar
              </p>
              <div className="mt-1.5 sm:mt-2">
                {isLoading ? (
                  <div className="h-8 w-20 animate-pulse rounded-lg bg-blue-200/50 dark:bg-blue-800/40" />
                ) : (
                  <h3 className="text-2xl font-bold tracking-tight text-blue-800 dark:text-blue-200">
                    {total} <span className="text-xs font-normal text-muted-foreground">sesi</span>
                  </h3>
                )}
              </div>
              <p className="mt-1 text-[11px] text-blue-600/80 dark:text-blue-400/80 truncate">
                {totalTentors} Tentor aktif • {totalPrograms} Program
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />
        </div>

        {/* Terjadwal */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-100 dark:border-amber-950/60 bg-linear-to-br from-amber-500/10 via-amber-500/5 to-transparent p-4 sm:p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold tracking-wider text-amber-700 dark:text-amber-400 uppercase">
                Sesi Terjadwal
              </p>
              <div className="mt-1.5 sm:mt-2">
                {isLoading ? (
                  <div className="h-8 w-20 animate-pulse rounded-lg bg-amber-200/50 dark:bg-amber-800/40" />
                ) : (
                  <h3 className="text-2xl font-bold tracking-tight text-amber-800 dark:text-amber-200">
                    {scheduled} <span className="text-xs font-normal text-muted-foreground">sesi</span>
                  </h3>
                )}
              </div>
              <p className="mt-1 text-[11px] text-amber-600/80 dark:text-amber-400/80 truncate">
                Menunggu waktu pelaksanaan
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/20">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-amber-500/10 blur-xl pointer-events-none" />
        </div>

        {/* Sedang Berlangsung */}
        <div className="relative overflow-hidden rounded-2xl border border-indigo-100 dark:border-indigo-950/60 bg-linear-to-br from-indigo-500/10 via-purple-500/5 to-transparent p-4 sm:p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold tracking-wider text-indigo-700 dark:text-indigo-400 uppercase">
                Sedang Berlangsung
              </p>
              <div className="mt-1.5 sm:mt-2">
                {isLoading ? (
                  <div className="h-8 w-20 animate-pulse rounded-lg bg-indigo-200/50 dark:bg-indigo-800/40" />
                ) : (
                  <h3 className="text-2xl font-bold tracking-tight text-indigo-800 dark:text-indigo-200">
                    {ongoing} <span className="text-xs font-normal text-muted-foreground">sesi</span>
                  </h3>
                )}
              </div>
              <p className="mt-1 text-[11px] text-indigo-600/80 dark:text-indigo-400/80 truncate">
                Kelas aktif berlangsung
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
              <PlayCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-indigo-500/10 blur-xl pointer-events-none" />
        </div>

        {/* Selesai */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-950/60 bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-transparent p-4 sm:p-5 shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 uppercase">
                Sesi Selesai
              </p>
              <div className="mt-1.5 sm:mt-2">
                {isLoading ? (
                  <div className="h-8 w-20 animate-pulse rounded-lg bg-emerald-200/50 dark:bg-emerald-800/40" />
                ) : (
                  <h3 className="text-2xl font-bold tracking-tight text-emerald-800 dark:text-emerald-200">
                    {completed} <span className="text-xs font-normal text-muted-foreground">sesi</span>
                  </h3>
                )}
              </div>
              <p className="mt-1 text-[11px] text-emerald-600/80 dark:text-emerald-400/80 truncate">
                {totalGroups} total grup rangkaian
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-500/20">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

