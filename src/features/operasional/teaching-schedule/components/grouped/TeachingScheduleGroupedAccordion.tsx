import { Accordion } from "@/components/ui/accordion";
import { TeachingScheduleGroupItem } from "./TeachingScheduleGroupItem";
import { Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  GroupedTeachingSchedule,
  TeachingSchedule,
} from "../../types/teaching-schedule.types";
import { useHasPermission } from "@/hooks/useHasPermission";

interface TeachingScheduleGroupedAccordionProps {
  groups: GroupedTeachingSchedule[];
  isLoading?: boolean;
  onView: (schedule: TeachingSchedule) => void;
  onEdit: (schedule: TeachingSchedule) => void;
  onDelete: (schedule: TeachingSchedule) => void;
  onJournal?: (schedule: TeachingSchedule) => void;
  onCreate?: () => void;
}

export function TeachingScheduleGroupedAccordion({
  groups,
  isLoading = false,
  onView,
  onEdit,
  onDelete,
  onJournal,
  onCreate,
}: TeachingScheduleGroupedAccordionProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("teaching-schedules.create");

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-6 w-48 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="flex gap-4">
              <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-4 w-40 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800/50" />
          </div>
        ))}
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 p-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-4 shadow-xs">
          <Inbox className="h-8 w-8 stroke-[1.5]" />
        </div>
        <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
          Tidak Ada Jadwal Mengajar Ditemukan
        </h4>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Belum ada data jadwal mengajar yang sesuai dengan filter atau belum ada kelompok jadwal yang dibuat.
        </p>
        {canCreate && onCreate && (
          <Button
            onClick={onCreate}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 text-xs px-4 py-2"
          >
            <Plus className="h-4 w-4" />
            Buat Jadwal Baru
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Menampilkan <span className="text-slate-900 dark:text-white font-bold">{groups.length}</span> rangkaian kelompok jadwal
        </p>
        <span className="text-[11px] text-slate-400">
          Klik untuk melihat daftar sesi di dalamnya
        </span>
      </div>

      <Accordion multiple className="space-y-3">
        {groups.map((group, idx) => (
          <TeachingScheduleGroupItem
            key={group.group_id || `group-idx-${idx}`}
            group={group}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onJournal={onJournal}
          />
        ))}
      </Accordion>
    </div>
  );
}
