import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  BookOpen,
  CalendarDays,
  Lock,
  CheckCircle2,
  Play,
  KeyRound,
  Eye,
  Search,
  CalendarClock,
  AlertCircle,
} from "lucide-react";
import type { StudentExam, ExamStatus } from "../../types/student.types";

const STATUS_CONFIG: Record<
  ExamStatus,
  { label: string; color: string; bg: string; dot: string; icon: typeof BookOpen }
> = {
  ongoing: {
    label: "Sedang Berlangsung",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/30",
    dot: "bg-amber-500 ring-amber-200 dark:ring-amber-900/50",
    icon: Clock,
  },
  available: {
    label: "Tersedia",
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-500/10 border-blue-200/80 dark:border-blue-500/30",
    dot: "bg-blue-500 ring-blue-200 dark:ring-blue-900/50",
    icon: BookOpen,
  },
  completed: {
    label: "Selesai",
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/30",
    dot: "bg-emerald-500 ring-emerald-200 dark:ring-emerald-900/50",
    icon: CheckCircle2,
  },
  expired: {
    label: "Waktu Habis",
    color: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/30",
    dot: "bg-rose-500 ring-rose-200 dark:ring-rose-900/50",
    icon: AlertCircle,
  },
  locked: {
    label: "Mendatang / Terkunci",
    color: "text-slate-500 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60",
    dot: "bg-slate-400 ring-slate-200 dark:ring-slate-800",
    icon: Lock,
  },
};

function formatDateShort(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface StudentTimelineViewProps {
  exams?: StudentExam[];
}

export function StudentTimelineView({ exams = [] }: StudentTimelineViewProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Filtered and sorted exams (hanya status selain completed)
  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      // Sembunyikan ujian yang sudah completed atau expired
      if (exam.status === "completed" || exam.status === "expired") {
        return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = exam.title.toLowerCase().includes(query);
        const matchesDesc = exam.description.toLowerCase().includes(query);
        const matchesModul = exam.modulTitle.toLowerCase().includes(query);
        const matchesSubject = exam.subject.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesModul && !matchesSubject) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      // Priority: ongoing first, then available, then locked, then expired, then completed
      const statusOrder: Record<ExamStatus, number> = {
        ongoing: 1,
        available: 2,
        locked: 3,
        expired: 4,
        completed: 5,
      };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
    });
  }, [exams, searchQuery]);

  const handleNavigateExam = (exam: StudentExam) => {
    if (exam.status === "locked") return;
    navigate(`/student/modul/${exam.modulId}/exam/${exam.id}`);
  };

  return (
    <div className="space-y-4">
      {/*  Section Header + Search (Identical to Modul Tab)  */}
      <div className="flex flex-col py-1 sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <CalendarClock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Timeline Ujian & Tugas yang Harus Dikerjakan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daftar seluruh ujian dari semua modul yang harus diselesaikan secara terjadwal.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari ujian, modul, atau mata pelajaran..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-blue-900/30"
          />
        </div>
      </div>

      {/*  Timeline Sequential Track  */}
      {filteredExams.length > 0 ? (
        <div className="relative space-y-4 pt-1">
          {/* Vertical Connecting Line */}
          <div className="absolute left-6 -translate-x-1/2 top-6 bottom-6 w-0.5 bg-slate-200 dark:bg-slate-800 hidden sm:block pointer-events-none" />

          {filteredExams.map((exam) => {
            const statusCfg = STATUS_CONFIG[exam.status];
            const StatusIcon = statusCfg.icon;
            const isLocked = exam.status === "locked";
            const isOngoing = exam.status === "ongoing";
            const isCompleted = exam.status === "completed";

            return (
              <div
                key={exam.id}
                className="relative flex flex-col sm:flex-row items-start sm:gap-4 group"
              >
                {/* Timeline Dot on Track */}
                <div className="hidden sm:flex w-12 shrink-0 items-center justify-center mt-6">
                  <div
                    className={`h-4 w-4 rounded-full ring-4 transition-all duration-300 group-hover:scale-125 ${statusCfg.dot}`}
                  />
                </div>

                {/* Timeline Card */}
                <div
                  onClick={() => handleNavigateExam(exam)}
                  className={`w-full flex-1 overflow-hidden rounded-3xl border bg-white p-5 sm:p-6 shadow-xs transition-all duration-300 dark:bg-slate-900 cursor-pointer ${
                    isLocked
                      ? "border-slate-200/60 opacity-70 dark:border-slate-800/60 cursor-not-allowed"
                      : isOngoing
                      ? "border-amber-300/80 shadow-[0_8px_30px_rgba(245,158,11,0.12)] dark:border-amber-500/40"
                      : "border-slate-200/80 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_12px_32px_rgba(37,99,235,0.09)] dark:border-slate-800/80 dark:hover:border-blue-500/40"
                  }`}
                >
                  {/* Top Bar: Subject Badge + Status + Token Alert */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Subject Pill */}
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                        <BookOpen className="h-3.5 w-3.5" />
                        {exam.subject}
                      </span>

                      {/* Modul Name Tag */}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        • {exam.modulTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {exam.tokenRequired && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                          <KeyRound className="h-3 w-3" />
                          Perlu Token
                        </span>
                      )}

                      {/* Status Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold ${statusCfg.bg} ${statusCfg.color}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusCfg.label}
                      </span>
                    </div>
                  </div>

                  {/* Title and Description */}
                  <div className="mt-3">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {exam.description}
                    </p>
                  </div>

                  {/* Specs & Schedule Grid */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50 text-xs">
                    {/* Schedule */}
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 sm:col-span-1">
                      <CalendarDays className="h-4 w-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10.5px] text-slate-400 block">Mulai Pengerjaan</span>
                        <span className="font-semibold truncate block">
                          {formatDateShort(exam.startDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 sm:col-span-1">
                      <CalendarDays className="h-4 w-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[10.5px] text-slate-400 block">Batas Pengerjaan</span>
                        <span className="font-semibold truncate block">
                          {formatDateShort(exam.endDate)}
                        </span>
                      </div>
                    </div>

                    {/* Duration & Questions */}
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Clock className="h-4 w-4 text-blue-500 shrink-0" />
                      <div>
                        <span className="text-[10.5px] text-slate-400 block">Durasi & Jumlah Soal</span>
                        <span className="font-semibold">
                          {exam.durationMinutes} Menit • {exam.totalQuestions} Soal
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ongoing Active Session Banner */}
                  {isOngoing && exam.timeLeftMinutes !== undefined && (
                    <div className="mt-4 space-y-2 rounded-2xl border border-amber-200/90 bg-amber-50/80 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
                      <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 animate-pulse text-amber-600" />
                          <span>Sesi Sedang Berlangsung</span>
                        </div>
                        <span>Tersisa {exam.timeLeftMinutes} Menit lagi</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-amber-200/70 dark:bg-amber-950">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all duration-500"
                          style={{
                            width: `${
                              ((exam.durationMinutes - exam.timeLeftMinutes) /
                                exam.durationMinutes) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Completed Exam Result Banner */}
                  {isCompleted && exam.score !== undefined && (
                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <div>
                          <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                            Tuntas Dikerjakan
                          </p>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                            {exam.score >= exam.passingScore
                              ? "Lulus Melampaui KKM"
                              : "Nilai di Bawah KKM"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1 font-black text-emerald-600 dark:text-emerald-400">
                        <span className="text-xl">{exam.score}</span>
                        <span className="text-xs text-emerald-600/70">/ 100</span>
                      </div>
                    </div>
                  )}

                  {/* Action Button Row */}
                  <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-3.5 sm:pt-4 dark:border-slate-800">
                    <div className="text-[11.5px] sm:text-xs text-slate-400 dark:text-slate-500">
                      Jadwal: {formatDateShort(exam.startDate)} s.d {formatDateShort(exam.endDate)}
                    </div>

                    <div className="w-full sm:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNavigateExam(exam);
                        }}
                        disabled={isLocked}
                        className={`w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 sm:py-2 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          isOngoing
                            ? "bg-amber-500 text-white shadow-xs hover:bg-amber-600"
                            : isCompleted
                            ? "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            : isLocked
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
                            : "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                        }`}
                      >
                        {isOngoing ? (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Lanjutkan Pengerjaan
                          </>
                        ) : isCompleted ? (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            Lihat Detail Nilai
                          </>
                        ) : isLocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Belum Dibuka
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Kerjakan Sekarang
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Tidak Ada Ujian pada Linimasa
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm">
            Tidak ada modul atau ujian yang sesuai dengan kata kunci pencarian "{searchQuery}".
          </p>
          <button
            onClick={() => setSearchQuery("")}
            className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Reset Pencarian
          </button>
        </div>
      )}
    </div>
  );
}

export default StudentTimelineView;
