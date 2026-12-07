import React from "react";
import { Users, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export interface RekapSummaryStats {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  avgScore: string;
  maxScore: number;
}

interface RekapResultsSummaryCardsProps {
  summaryStats: RekapSummaryStats;
  pendingEssayCount: number;
}

export const RekapResultsSummaryCards: React.FC<RekapResultsSummaryCardsProps> = ({
  summaryStats,
  pendingEssayCount,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Siswa */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase text-slate-400 block">Total Siswa</span>
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {summaryStats.total}
            </span>
          </div>
        </div>
      </div>

      {/* Selesai */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase text-slate-400 block">Selesai</span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {summaryStats.completed}
            </span>
          </div>
        </div>
      </div>

      {/* Sedang Mengerjakan */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0 border border-amber-100 dark:border-amber-900/50">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase text-slate-400 block">Mengerjakan</span>
            <span className="text-lg font-bold text-amber-600 dark:text-amber-400">
              {summaryStats.inProgress}
            </span>
          </div>
        </div>
      </div>

      {/* Status Koreksi Esai */}
      <div
        className={`rounded-2xl border p-4 shadow-xs transition-all ${
          pendingEssayCount > 0
            ? "border-amber-300 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/30"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 border ${
              pendingEssayCount > 0
                ? "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/60 dark:text-amber-300 dark:border-amber-800 animate-pulse"
                : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900/50"
            }`}
          >
            {pendingEssayCount > 0 ? (
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>
          <div>
            <span className="text-[11px] font-medium uppercase text-slate-400 block">Status Esai</span>
            <span
              className={`text-lg font-bold ${
                pendingEssayCount > 0
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {pendingEssayCount > 0 ? `${pendingEssayCount} Pending` : "Selesai Dinilai"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
