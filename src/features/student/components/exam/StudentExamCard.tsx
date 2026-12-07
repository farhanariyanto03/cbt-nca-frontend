import {
  Clock,
  BookOpen,
  CalendarDays,
  Lock,
  CheckCircle2,
  Play,
  Award,
  KeyRound,
  Eye,
  AlertCircle,
  Radio,
} from "lucide-react";
import type { StudentExam, ExamStatus } from "../../types/student.types";

interface StudentExamCardProps {
  exam: StudentExam;
  onSelectExam: (exam: StudentExam) => void;
}

const STATUS_CONFIG: Record<
  ExamStatus,
  { label: string; color: string; bg: string; icon: typeof BookOpen }
> = {
  available: {
    label: "Tersedia",
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-500/10 border-blue-200/60 dark:border-blue-500/20",
    icon: BookOpen,
  },
  ongoing: {
    label: "Sedang Berlangsung",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-amber-500/20",
    icon: Clock,
  },
  completed: {
    label: "Selesai",
    color: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/60 dark:border-emerald-500/20",
    icon: CheckCircle2,
  },
  expired: {
    label: "Waktu Habis",
    color: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-500/10 border-rose-200/60 dark:border-rose-500/20",
    icon: AlertCircle,
  },
  locked: {
    label: "Terkunci",
    color: "text-slate-500 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800/60 border-slate-200/60 dark:border-slate-700/60",
    icon: Lock,
  },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function StudentExamCard({ exam, onSelectExam }: StudentExamCardProps) {
  const statusCfg = STATUS_CONFIG[exam.status];
  const StatusIcon = statusCfg.icon;

  // Pure check: upcoming lobby exam has status 'locked' with a defined startDate
  const isUpcomingLobby =
    exam.status === "locked" &&
    Boolean(exam.startDate);

  const isLocked = exam.status === "locked" && !isUpcomingLobby;

  return (
    <div
      onClick={() => onSelectExam(exam)}
      className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-300 dark:bg-slate-900 cursor-pointer ${
        isLocked
          ? "border-slate-200/60 opacity-65 dark:border-slate-800/60 cursor-not-allowed"
          : "border-slate-200/80 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_12px_32px_rgba(37,99,235,0.09)] dark:border-slate-800/80 dark:hover:border-blue-500/40 dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
      }`}
    >
      <div>
        {/* Status Badge & Meta */}
        <div className="flex items-center justify-between gap-2">
          {isUpcomingLobby ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30">
              <Radio className="h-3 w-3 text-blue-500 animate-pulse" />
              Ruang Tunggu
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${statusCfg.bg} ${statusCfg.color}`}
            >
              <StatusIcon className="h-3 w-3" />
              {statusCfg.label}
            </span>
          )}

          {exam.tokenRequired && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <KeyRound className="h-3 w-3 text-amber-500" />
              Perlu Token
            </span>
          )}
        </div>

        {/* Exam Title & Subject */}
        <div className="mt-3">
          <h4 className="text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400 line-clamp-1">
            {exam.title}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {exam.description}
          </p>
        </div>

        {/* Specs Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            <span>{exam.durationMinutes} Menit</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
            <span>{exam.totalQuestions} Soal</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">Sampai: {formatDate(exam.endDate)}</span>
          </div>
        </div>

        {/* Ongoing Timer */}
        {exam.status === "ongoing" && exam.timeLeftMinutes !== undefined && (
          <div className="mt-3.5 space-y-1.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-2.5 dark:border-amber-500/20 dark:bg-amber-500/10">
            <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <span>Sisa Waktu Pengerjaan</span>
              <span>{exam.timeLeftMinutes} Menit</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-amber-200/60 dark:bg-amber-950">
              <div
                className="h-full rounded-full bg-amber-500"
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

        {/* Completed Score */}
        {exam.status === "completed" && exam.score !== undefined && (
          <div className="mt-3.5 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-500/10">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Nilai Diperoleh
            </span>
            <div className="flex items-center gap-1 font-black text-emerald-600 dark:text-emerald-400">
              <Award className="h-4 w-4" />
              <span className="text-base">{exam.score}</span>
              <span className="text-xs text-emerald-600/70 dark:text-emerald-400/70">
                / 100
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectExam(exam);
          }}
          disabled={isLocked}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
            isUpcomingLobby
              ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
              : exam.status === "ongoing"
              ? "bg-amber-500 text-white shadow-xs hover:bg-amber-600"
              : exam.status === "completed"
              ? "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              : exam.status === "expired"
              ? "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              : isLocked
              ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
              : "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
          }`}
        >
          {isUpcomingLobby ? (
            <>
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              Masuk Ruang Tunggu
            </>
          ) : exam.status === "ongoing" ? (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Lanjutkan Ujian
            </>
          ) : exam.status === "completed" ? (
            <>
              <Eye className="h-3.5 w-3.5" />
              Lihat Detail Hasil
            </>
          ) : exam.status === "expired" ? (
            <>
              <AlertCircle className="h-3.5 w-3.5" />
              Waktu Ujian Berakhir
            </>
          ) : isLocked ? (
            <>
              <Lock className="h-3.5 w-3.5" />
              Belum Tersedia
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              Lihat Detail Ujian
            </>
          )}
        </button>
      </div>
    </div>
  );
}
