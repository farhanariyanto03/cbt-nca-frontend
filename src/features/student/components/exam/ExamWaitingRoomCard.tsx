import { useState, useEffect, useMemo } from "react";
import {
  Clock,
  Radio,
  Users,
  BookOpen,
  Play,
  CheckCircle2,
} from "lucide-react";

interface ExamWaitingRoomCardProps {
  examTitle: string;
  subject?: string;
  modulTitle?: string;
  startTime?: string | null;
  durationMinutes?: number;
  totalQuestions?: number;
  totalRegistered?: number;
  onExamReady?: () => void;
  canStart?: boolean;
  isStarting?: boolean;
  onStartExam?: () => void;
}

function calcRemainingSeconds(targetTime?: string | null): number {
  if (!targetTime) return 0;
  try {
    const target = new Date(targetTime).getTime();
    if (isNaN(target)) return 0;
    return Math.max(0, Math.ceil((target - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export function ExamWaitingRoomCard({
  examTitle,
  subject,
  modulTitle,
  startTime,
  durationMinutes = 60,
  totalQuestions = 0,
  totalRegistered = 0,
  onExamReady,
  canStart = false,
  isStarting = false,
  onStartExam,
}: ExamWaitingRoomCardProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    calcRemainingSeconds(startTime)
  );

  useEffect(() => {
    if (!startTime) return;

    const timer = setInterval(() => {
      const remaining = calcRemainingSeconds(startTime);
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        onExamReady?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime, onExamReady]);

  // Split seconds into days, hours, minutes, seconds
  const timeUnits = useMemo(() => {
    const days = Math.floor(secondsLeft / 86400);
    const hours = Math.floor((secondsLeft % 86400) / 3600);
    const minutes = Math.floor((secondsLeft % 3600) / 60);
    const seconds = secondsLeft % 60;
    return { days, hours, minutes, seconds };
  }, [secondsLeft]);

  const isZero = secondsLeft <= 0;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-blue-200/90 bg-linear-to-b from-blue-50/80 via-white to-indigo-50/40 p-6 sm:p-8 dark:border-blue-900/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20 space-y-6">
      {/* Decorative background blur glow */}
      <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Top Header / Live Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1 text-xs font-bold text-blue-700 shadow-xs dark:border-blue-800 dark:bg-slate-800 dark:text-blue-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600" />
          </span>
          <Radio className="h-3.5 w-3.5 text-blue-500" />
          <span>Ruang Tunggu Ujian Serentak (Lobby)</span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>Hitung Mundur Waktu Mulai</span>
        </div>
      </div>

      {/* Main Announcement */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          {examTitle || subject || modulTitle || "CBT NATEXA"}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
          {isZero ? "Waktu Ujian Telah Tiba!" : "Ujian Akan Dimulai Dalam"}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          {isZero
            ? "Pintu ruang ujian sudah dibuka. Pastikan Anda telah memasukkan token jika diperlukan dan bersiap memulai."
            : "Silakan tunggu di halaman ini. Lembar ujian akan siap dibuka secara serentak begitu hitung mundur selesai."}
        </p>
      </div>

      {/* Countdown Grid (Live Digital Clock) */}
      {!isZero ? (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-lg mx-auto">
          {/* Days */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-800/80">
            <span className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
              {String(timeUnits.days).padStart(2, "0")}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Hari
            </span>
          </div>

          {/* Hours */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-800/80">
            <span className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
              {String(timeUnits.hours).padStart(2, "0")}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Jam
            </span>
          </div>

          {/* Minutes */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-800/80">
            <span className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
              {String(timeUnits.minutes).padStart(2, "0")}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Menit
            </span>
          </div>

          {/* Seconds */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50/70 p-3 sm:p-4 text-center shadow-xs dark:border-blue-900/60 dark:bg-blue-950/30">
            <span className="text-2xl sm:text-4xl font-black text-blue-600 dark:text-blue-400 tabular-nums animate-pulse">
              {String(timeUnits.seconds).padStart(2, "0")}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mt-1">
              Detik
            </span>
          </div>
        </div>
      ) : (
        <div className="max-w-md mx-auto rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center shadow-xs dark:border-emerald-800/60 dark:bg-emerald-950/30">
          <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm mb-1">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span>Sesi Ujian Telah Dimulai</span>
          </div>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-400">
            Anda dapat langsung menekan tombol mulai di panel samping untuk masuk ke ruang ujian.
          </p>
          {onStartExam && (
            <button
              type="button"
              onClick={onStartExam}
              disabled={!canStart || isStarting}
              className="mt-3.5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Masuk Lembar Ujian Sekarang</span>
            </button>
          )}
        </div>
      )}

      {/* Bottom Context Info Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
        <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400">Alokasi Waktu</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {durationMinutes} Menit
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400">Jumlah Soal</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {totalQuestions} Butir Soal
            </span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 p-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400">Peserta Terdaftar</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {totalRegistered > 0 ? `${totalRegistered} Siswa` : "Terdaftar"}
            </span>
          </div>
        </div>
      </div>

      {/* Friendly Motivation Tip */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5 text-xs text-blue-900/80 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-300">
        <span className="leading-relaxed">
          <strong>Tips:</strong> Tarik napas perlahan dan siapkan kertas coret jika diperlukan. Sistem CBT akan menyimpan setiap jawaban Anda secara otomatis.
        </span>
      </div>
    </div>
  );
}
