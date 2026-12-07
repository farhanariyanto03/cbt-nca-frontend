import { Calendar, Clock, GraduationCap, BookOpen, Video, MapPin, Repeat } from "lucide-react";
import type { TeachingSchedule } from "../../types/teaching-schedule.types";

export interface TeachingScheduleDetailBannerProps {
  schedule: TeachingSchedule;
  formattedDate: string;
  durationText: string | null;
}

export function TeachingScheduleDetailBanner({
  schedule,
  formattedDate,
  durationText,
}: TeachingScheduleDetailBannerProps) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-linear-to-r from-blue-600/10 via-indigo-600/10 to-transparent p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              <GraduationCap className="h-3.5 w-3.5" />
              {schedule.program?.name || "Program Belajar"}
            </span>
            {schedule.modul?.name && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <BookOpen className="h-3.5 w-3.5" />
                {schedule.modul.name}
              </span>
            )}
            {schedule.group_id && (
              <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 dark:bg-purple-950/60 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                <Repeat className="h-3 w-3" />
                Rangkaian Jadwal Berulang
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
            {schedule.title}
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <Calendar className="h-4 w-4 text-blue-500" />
            <span>{formattedDate}</span>
            <span>•</span>
            <Clock className="h-4 w-4 text-amber-500" />
            <span>{schedule.start_time} - {schedule.end_time} WIB</span>
            {durationText && <span>({durationText})</span>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {schedule.class_type === "online" ? (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 p-4 text-sky-700 dark:text-sky-300">
              <Video className="h-6 w-6" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Kelas Daring
                </span>
                <span className="text-xs font-semibold">Online Meeting</span>
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 p-4 text-indigo-700 dark:text-indigo-300">
              <MapPin className="h-6 w-6" />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Tatap Muka
                </span>
                <span className="text-xs font-semibold">Offline di Bimbel</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TeachingScheduleDetailBanner;

