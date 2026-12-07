import {
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { ScheduleStatusBadge, JournalStatusBadge } from "@/components/ui/status-badge";
import {
  User,
  BookOpen,
  Calendar,
  MapPin,
  Video,
  Eye,
  Edit2,
  Trash2,
  Clock,
  Layers,
  Upload,
} from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import type {
  GroupedTeachingSchedule,
  TeachingSchedule,
} from "../../types/teaching-schedule.types";
import { useHasPermission } from "@/hooks/useHasPermission";
import { isTeachingDatePassedOrToday } from "../table/columns";

const DAY_LABELS: Record<string, string> = {
  senin: "Senin",
  selasa: "Selasa",
  rabu: "Rabu",
  kamis: "Kamis",
  jumat: "Jumat",
  sabtu: "Sabtu",
  minggu: "Minggu",
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

function formatDateNice(dateStr?: string | null) {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return format(d, "dd MMM yyyy", { locale: localeId });
    }
  } catch {
    // fallback
  }
  return dateStr;
}

interface TeachingScheduleGroupItemProps {
  group: GroupedTeachingSchedule;
  onView: (schedule: TeachingSchedule) => void;
  onEdit: (schedule: TeachingSchedule) => void;
  onDelete: (schedule: TeachingSchedule) => void;
  onJournal?: (schedule: TeachingSchedule) => void;
}

export function TeachingScheduleGroupItem({
  group,
  onView,
  onEdit,
  onDelete,
  onJournal,
}: TeachingScheduleGroupItemProps) {
  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("teaching-schedules.update");
  const canDelete = hasPermission("teaching-schedules.delete");
  const canCreateJournal = hasPermission("teaching-journals.submit");

  const progress = group.progress;
  const total = progress.total_sessions || 1;
  const completedPct = Math.round(((progress.completed_sessions || 0) / total) * 100);

  const itemValue = group.group_id || `group-${group.title}-${group.date_range.start_date}`;

  const formattedStartDate = formatDateNice(group.date_range.start_date);
  const formattedEndDate = formatDateNice(group.date_range.end_date);
  const isSameDate = group.date_range.start_date === group.date_range.end_date;

  return (
    <AccordionItem
      value={itemValue}
      className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-2xs transition-all hover:border-blue-400/60 dark:hover:border-blue-500/40"
    >
      <AccordionTrigger className="w-full p-4 sm:p-5 hover:no-underline group items-center cursor-pointer">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 w-full text-left pr-4">
          {/* Kolom Kiri: Judul, Info Kelas, Tentor, Periode, & Pola Hari */}
          <div className="space-y-2.5 min-w-0 flex-1">
            {/* Baris 1: Judul Utama + Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 px-2.5 py-1 text-xs font-semibold border border-blue-200/60 dark:border-blue-800/60">
                <Layers className="h-3.5 w-3.5" />
                {group.group_id ? "Rangkaian Kelas" : "Sesi Mandiri"}
              </span>

              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {group.title}
              </h4>

              {group.class_type && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                  {group.class_type === "online" ? (
                    <>
                      <Video className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                      Daring
                    </>
                  ) : (
                    <>
                      <MapPin className="h-3.5 w-3.5 text-rose-500" />
                      Tatap Muka
                    </>
                  )}
                </span>
              )}
            </div>

            {/* Baris 2: Metadata Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {group.tentor?.name && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                  <User className="h-3.5 w-3.5 text-blue-500" />
                  <span className="font-medium">{group.tentor.name}</span>
                </div>
              )}

              {group.program?.name && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                  <span>{group.program.name}</span>
                  {group.modul?.name && (
                    <span className="text-slate-400">({group.modul.name})</span>
                  )}
                </div>
              )}

              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                <Calendar className="h-3.5 w-3.5 text-amber-500" />
                <span>
                  {isSameDate
                    ? formattedStartDate
                    : `${formattedStartDate} - ${formattedEndDate}`}
                </span>
              </div>

              {group.room_or_link && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60 truncate max-w-[220px]">
                  <span>📍 {group.room_or_link}</span>
                </div>
              )}
            </div>

            {/* Baris 3: Pola Hari Berulang */}
            {group.days_pattern && group.days_pattern.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {group.days_pattern.map((dp, idx) => {
                  const dayName = DAY_LABELS[dp.day?.toLowerCase()] || dp.day;
                  return (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-md border border-blue-200/60 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/40 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-300"
                    >
                      <Clock className="h-3 w-3 text-blue-500" />
                      {dayName} ({dp.start_time} - {dp.end_time})
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Kolom Kanan: Status & Progress Bar (diberi jarak aman dari icon trigger) */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 dark:border-slate-800/80 lg:pl-4">
            {/* Status Pill */}
            <div className="flex items-center gap-2">
              {progress.ongoing_sessions > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 dark:bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-500/30 animate-pulse">
                  {progress.ongoing_sessions} Berlangsung
                </span>
              ) : progress.completed_sessions === total ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  Semua Selesai
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 dark:bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-500/30">
                  <Clock className="h-3.5 w-3.5" />
                  {progress.scheduled_sessions} Terjadwal
                </span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-36 text-right">
              <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                <span>Progress</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  {progress.completed_sessions}/{progress.total_sessions} Sesi ({completedPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-linear-to-r from-blue-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${completedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 p-4 sm:p-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daftar Sesi Pelaksanaan ({group.sessions.length} Sesi)
            </h5>
            {group.group_id && canDelete && group.sessions.length > 0 && group.progress.completed_sessions < group.progress.total_sessions && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(group.sessions[0]);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Seluruh Kelompok
              </button>
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-semibold">
                <tr>
                  <th className="py-2.5 px-3 w-12 text-center">#</th>
                  <th className="py-2.5 px-3">Tanggal & Hari</th>
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Ruangan / Link</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {group.sessions.map((session, index) => {
                  const dayName =
                    DAY_LABELS[session.day_of_week?.toLowerCase() || ""] ||
                    session.day_of_week ||
                    "-";
                  return (
                    <tr
                      key={session.id}
                      onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.closest("button") || target.closest("a") || target.closest("input")) return;
                        onView(session);
                      }}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3 text-center font-medium text-slate-400">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {dayName}, {formatDateNice(session.teaching_date)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-600 dark:text-slate-300">
                        {session.start_time} - {session.end_time}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        {session.room_or_link || "-"}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-col gap-1 items-start">
                          <ScheduleStatusBadge status={session.status} size="sm" />
                          {session.journal || session.has_journal ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onJournal?.(session);
                              }}
                              className="cursor-pointer hover:opacity-80 transition inline-flex items-center"
                              title="Lihat / revisi jurnal mengajar"
                            >
                              <JournalStatusBadge status={session.journal?.status || "submitted"} size="sm" />
                            </button>
                          ) : !isTeachingDatePassedOrToday(session.teaching_date) ? (
                            <span
                              className="text-[10px] text-slate-400"
                              title="Jurnal baru dapat diisi pada atau setelah hari jadwal pelaksanaan"
                            >
                              Belum Waktunya
                            </span>
                          ) : canCreateJournal && onJournal && session.status !== "cancelled" ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onJournal(session);
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 px-2 py-0.5 text-[10.5px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                              title="Isi jurnal mengajar & foto bukti"
                            >
                              <Upload className="h-3 w-3" />
                              + Isi Jurnal
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">Jurnal: Belum</span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onView(session)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400 transition cursor-pointer"
                            title="Detail Sesi"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {canUpdate && session.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => onEdit(session)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-amber-400 transition cursor-pointer"
                              title="Edit Sesi"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                          )}
                          {canDelete && session.status !== "completed" && (
                            <button
                              type="button"
                              onClick={() => onDelete(session)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400 transition cursor-pointer"
                              title="Hapus Sesi"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View */}
          <div className="sm:hidden space-y-2">
            {group.sessions.map((session, index) => {
              const dayName =
                DAY_LABELS[session.day_of_week?.toLowerCase() || ""] ||
                session.day_of_week ||
                "-";
              return (
                <div
                  key={session.id}
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest("button") || target.closest("a") || target.closest("input")) return;
                    onView(session);
                  }}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 cursor-pointer hover:border-blue-400/60 dark:hover:border-blue-500/40 transition"
                >
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="text-[11px] font-bold text-slate-400">
                      Sesi #{index + 1}
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <ScheduleStatusBadge status={session.status} size="sm" />
                      {session.journal || session.has_journal ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onJournal?.(session);
                          }}
                          className="cursor-pointer hover:opacity-80 transition"
                        >
                          <JournalStatusBadge status={session.journal?.status || "submitted"} size="sm" />
                        </button>
                      ) : !isTeachingDatePassedOrToday(session.teaching_date) ? (
                        <span
                          className="text-[10.5px] text-slate-400"
                          title="Jurnal baru dapat diisi pada atau setelah hari jadwal pelaksanaan"
                        >
                          Belum Waktunya
                        </span>
                      ) : canCreateJournal && onJournal && session.status !== "cancelled" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onJournal(session);
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[10.5px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition cursor-pointer"
                        >
                          <Upload className="h-3 w-3" />
                          + Isi Jurnal
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {dayName}, {formatDateNice(session.teaching_date)}
                    </p>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      ⏰ {session.start_time} - {session.end_time} • 📍 {session.room_or_link || "-"}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onView(session)}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Detail
                    </button>
                    {canUpdate && session.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => onEdit(session)}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400"
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Edit
                      </button>
                    )}
                    {canDelete && session.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => onDelete(session)}
                        className="inline-flex items-center gap-1 rounded-md bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
