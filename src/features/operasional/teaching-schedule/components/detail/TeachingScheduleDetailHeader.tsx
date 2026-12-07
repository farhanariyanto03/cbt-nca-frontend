import { Link } from "react-router-dom";
import { ArrowLeft, Edit3, Trash2 } from "lucide-react";
import { ScheduleStatusBadge } from "@/components/ui/status-badge";
import type { TeachingSchedule } from "../../types/teaching-schedule.types";

export interface TeachingScheduleDetailHeaderProps {
  schedule: TeachingSchedule;
  canUpdate: boolean;
  canDelete: boolean;
  backUrl: string;
  onDelete: () => void;
}

export function TeachingScheduleDetailHeader({
  schedule,
  canUpdate,
  canDelete,
  backUrl,
  onDelete,
}: TeachingScheduleDetailHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              Detail Jadwal Mengajar
            </h1>
            <ScheduleStatusBadge status={schedule.status} size="md" />
          </div>
          <p className="text-[13px] text-slate-400">
            Rincian agenda pembelajaran, pengajar, waktu, dan lokasi kelas
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        {canUpdate && schedule.status !== "completed" && (
          <Link
            to={`/operasional/schedule/update/${schedule.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs transition cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Ubah Jadwal</span>
          </Link>
        )}

        {canDelete && schedule.status !== "completed" && (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-400 shadow-xs transition cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Hapus</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default TeachingScheduleDetailHeader;
