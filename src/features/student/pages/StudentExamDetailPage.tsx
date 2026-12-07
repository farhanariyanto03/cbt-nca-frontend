import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  ShieldAlert,
  KeyRound,
  CheckCircle2,
  FileText,
  AlertCircle,
  Play,
  GraduationCap,
  Info,
  Lock,
  Loader2,
  Trophy,
  Radio,
  FileCheck2,
} from "lucide-react";
import { useExam, useStartExam } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getExamById } from "../data/studentDummyData";
import { mapExamToStudentExam } from "../utils/examAdapter";
import { examStorage } from "../utils/examStorage";
import usePageTitle from "@/hooks/usePageTitle";
import { showErrorAlert, showErrorToast } from "@/components/ui/sweet-alert";
import { ExamWaitingRoomCard, ExamLeaderboardModal } from "../components/exam";

function formatDate(dateStr?: string) {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function StudentExamDetailPage() {
  usePageTitle("Detail Ujian");
  const { modulId, examId } = useParams<{
    modulId: string;
    examId: string;
  }>();
  const navigate = useNavigate();

  const [tokenInput, setTokenInput] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const { data: modulResponse, isLoading: isLoadingModul } = useModul(modulId);
  const { data: examResponse, isLoading: isLoadingExam, refetch: refetchExam } = useExam(examId);
  const { mutate: startExamMutate, isPending: isStarting } = useStartExam();

  const rawExam = examResponse?.data;

  const exam = useMemo(() => {
    if (examResponse?.data) {
      return mapExamToStudentExam(
        examResponse.data,
        modulResponse?.data?.name,
        modulResponse?.data?.program?.name
      );
    }
    return examId ? getExamById(examId) : undefined;
  }, [examResponse, examId, modulResponse]);

  // Check for Waiting Room state: exam start time has not arrived yet
  const isTimeBeforeStart = Boolean(
    rawExam?.is_started === false ||
    exam?.status === "locked" ||
    (() => {
      const startStr = rawExam?.start_time || exam?.startDate;
      const serverStr = rawExam?.server_time;
      if (!startStr || !serverStr) return false;
      const serverTime = new Date(serverStr).getTime();
      const startTime = new Date(startStr).getTime();
      return !isNaN(serverTime) && !isNaN(startTime) && serverTime < startTime;
    })()
  );

  const isLoading = isLoadingExam || isLoadingModul;

  if (isLoading) {
    return (
      <div className="w-full space-y-6 animate-pulse">
        <div className="h-5 w-64 rounded-lg bg-slate-100 dark:bg-slate-800" />
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-800" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
            <div className="h-48 rounded-3xl bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="h-80 rounded-3xl bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto mb-4">
          <AlertCircle className="h-7 w-7" />
        </div>
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Ujian tidak ditemukan
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
          Data ujian tidak ditemukan dalam sistem atau telah dihapus.
        </p>
        <button
          onClick={() => navigate(modulId ? `/student/modul/${modulId}` : "/student/dashboard")}
          className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-all cursor-pointer"
        >
          Kembali ke Daftar Ujian
        </button>
      </div>
    );
  }

  const isCompleted = exam.status === "completed";
  const isExpired = exam.status === "expired";
  const isOngoing = exam.status === "ongoing";
  const isWaitingRoom = !isCompleted && !isExpired && !isOngoing && isTimeBeforeStart;
  const isLocked = exam.status === "locked" && !isWaitingRoom;

  const canViewLeaderboard = Boolean(exam.showLeaderboard ?? rawExam?.show_leaderboard ?? exam.showResult);
  const canViewDiscussion =
    Boolean(exam.showDiscussion ?? examResponse?.data?.show_discussion) &&
    isCompleted;
  const discussionUrl = modulId
    ? `/student/modul/${modulId}/exam/${exam.id}/discussion`
    : `/student/exam/${exam.id}/discussion`;

  const isTokenFilled = !exam.tokenRequired || tokenInput.trim().length > 0;
  const isAgreementChecked = agreed || isOngoing;
  const canStart =
    isTokenFilled &&
    isAgreementChecked &&
    !isLocked &&
    !isExpired &&
    !isCompleted &&
    !isWaitingRoom;

  const handleStartExam = () => {
    setErrorMsg(null);

    if (!canStart || isStarting) return;

    startExamMutate(
      {
        id: exam.id,
        payload: {
          token: tokenInput.trim() ? tokenInput.trim() : undefined,
        },
      },
      {
        onSuccess: (res: any) => {
          const startedAt =
            res?.data?.started_at ||
            res?.started_at ||
            exam.startDate ||
            new Date().toISOString();
          examStorage.setStartTime(exam.id, startedAt);
          navigate(`/student/exam/${exam.id}/room`);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal memulai ujian.");
          showErrorToast(apiMessage || "Gagal memulai ujian");
        },
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Breadcrumbs Navigation */}
      <Breadcrumb>
        <BreadcrumbList className="text-xs">
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/student/dashboard"
              onClick={(e) => {
                e.preventDefault();
                navigate("/student/dashboard");
              }}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Daftar Modul</span>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {modulId && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href={`/student/modul/${modulId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/student/modul/${modulId}`);
                  }}
                  className="font-medium text-slate-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer max-w-[150px] sm:max-w-xs truncate"
                >
                  {exam.modulTitle || "Daftar Ujian"}
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-52 sm:max-w-md">
              {exam.title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <GraduationCap className="h-3.5 w-3.5" />
                {exam.subject}
              </span>

              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                • {exam.modulTitle}
              </span>

              {/* Status Badge */}
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                  isOngoing
                    ? "bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30"
                    : isCompleted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30"
                    : isExpired
                    ? "bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30"
                    : isWaitingRoom
                    ? "bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                    : isLocked
                    ? "bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                    : "bg-blue-50 text-blue-700 border border-blue-200/80 dark:bg-blue-500/10 dark:text-blue-300"
                }`}
              >
                {isWaitingRoom && <Radio className="h-3 w-3 animate-pulse text-blue-600 dark:text-blue-400" />}
                {isOngoing
                  ? "Sedang Berlangsung"
                  : isCompleted
                  ? "Selesai Dikerjakan"
                  : isExpired
                  ? "Waktu Ujian Berakhir"
                  : isWaitingRoom
                  ? "Ruang Tunggu (Lobby)"
                  : isLocked
                  ? "Terkunci / Belum Dibuka"
                  : "Tersedia untuk Dikerjakan"}
              </span>
            </div>

            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100">
              {exam.title}
            </h1>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {exam.description || "Ujian evaluasi pembelajaran berbasis Computer Based Test (CBT)."}
            </p>
          </div>

          {/* Schedule Badges */}
          <div className="flex flex-wrap md:flex-col gap-2.5 shrink-0 text-xs">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                Waktu Mulai Ujian
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {formatDate(exam.startDate)}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                Batas Akhir Selesai
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {formatDate(exam.endDate)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Specs, Waiting Room, Result & Rules */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Waiting Room Card (If before scheduled start time) */}
          {isWaitingRoom && (
            <ExamWaitingRoomCard
              examTitle={exam.title}
              subject={exam.subject}
              modulTitle={exam.modulTitle || rawExam?.modul?.name}
              startTime={rawExam?.start_time || exam.startDate}
              durationMinutes={rawExam?.duration ?? exam.durationMinutes}
              totalQuestions={rawExam?.exam_questions_count ?? exam.totalQuestions}
              totalRegistered={rawExam?.students_count ?? 0}
              canStart={canStart}
              isStarting={isStarting}
              onStartExam={handleStartExam}
              onExamReady={() => {
                refetchExam();
              }}
            />
          )}

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 mb-2">
                <Clock className="h-4 w-4" />
              </div>
              <span className="text-[11px] text-slate-400">Durasi Ujian</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {exam.durationMinutes} Menit
              </span>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400 mb-2">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="text-[11px] text-slate-400">Total Soal</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {exam.totalQuestions} Butir Soal
              </span>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 mb-2">
                <FileText className="h-4 w-4" />
              </div>
              <span className="text-[11px] text-slate-400">Batas Kesempatan</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {exam.attemptCount} / {exam.maxAttempts} Kali
              </span>
            </div>
          </div>

          {/* Completed Result Banner & Leaderboard Access */}
          {isCompleted && (
            <div className="space-y-3">
              {exam.showResult ? (
                <div className="rounded-3xl border border-emerald-200 bg-linear-to-r from-emerald-50 to-teal-50/60 p-6 dark:border-emerald-500/20 dark:from-emerald-950/20 dark:to-teal-950/20 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <FileCheck2 className="h-4 w-4" />
                        Hasil Pengerjaan Ujian
                      </span>
                      <p className="text-lg font-black text-emerald-900 dark:text-emerald-100">
                        Ujian Selesai Dikerjakan
                      </p>
                      <p className="text-xs text-emerald-700/80 dark:text-emerald-400">
                        Nilai telah dicatat pada sistem evaluasi belajar Anda, Jika ada soal esai dan pg komplek maka akan memakan waktu beberapa menit untuk penilaian .
                      </p>
                    </div>
                    {exam.score !== undefined && (
                      <div className="flex items-baseline gap-1 font-black text-emerald-700 dark:text-emerald-300">
                        <span className="text-4xl">{exam.score}</span>
                        <span className="text-xs text-emerald-600/80 dark:text-emerald-400">Poin</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-blue-200 bg-linear-to-r from-blue-50 to-indigo-50/60 p-6 dark:border-blue-500/20 dark:from-blue-950/20 dark:to-indigo-950/20 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Hasil Pengerjaan Ujian
                      </span>
                      <p className="text-lg font-black text-blue-900 dark:text-blue-100">
                        Ujian Selesai Dikerjakan
                      </p>
                      <p className="text-xs text-blue-700/80 dark:text-blue-400">
                        Nilai dan hasil akhir ujian tidak ditampilkan untuk sesi ini sesuai kebijakan pengajar.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Hall of Fame / Leaderboard Card */}
              {canViewLeaderboard && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 dark:border-amber-800/60 dark:bg-amber-950/30 p-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700/50">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-amber-900 dark:text-amber-100">
                        Papan Peringkat & Hall of Fame
                      </p>
                      <p className="text-[11.5px] text-amber-700/80 dark:text-amber-300/80">
                        Lihat podium juara dan posisi peringkat Anda di antara seluruh peserta.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLeaderboard(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer shrink-0"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    Buka Papan Peringkat
                  </button>
                </div>
              )}

              {canViewDiscussion && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 dark:border-sky-800/60 dark:bg-sky-950/30 p-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-600 dark:text-sky-300">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-sky-900 dark:text-sky-100">
                        Pembahasan Ujian Tersedia
                      </p>
                      <p className="text-[11.5px] text-sky-700/80 dark:text-sky-300/80">
                        Kunci jawaban dan pembahasan setiap butir soal dapat Anda pelajari.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(discussionUrl)}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition cursor-pointer shrink-0"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Lihat Pembahasan
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Expired / Deadline Passed Banner */}
          {isExpired && (
            <div className="rounded-3xl border border-rose-200 bg-linear-to-r from-rose-50 to-red-50/60 p-6 dark:border-rose-500/20 dark:from-rose-950/20 dark:to-red-950/20 shadow-xs">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                    Batas Waktu Berakhir
                  </span>
                  <p className="text-lg font-black text-rose-900 dark:text-rose-100">
                    Ujian Tidak Dikerjakan / Waktu Habis
                  </p>
                  <p className="text-xs text-rose-700/80 dark:text-rose-400 leading-relaxed">
                    Tenggat waktu pengerjaan untuk ujian ini telah berakhir ({formatDate(exam.endDate)}) dan Anda tercatat belum menyelesaikan sesi ujian ini. Anda tidak dapat lagi memulai atau mengerjakan ujian ini. Jika Anda terkendala, silahkan Hubungi Pengajar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Rules & Instructions Cards */}
          <div className="space-y-4">
            {/* Tata Tertib */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                Tata Tertib & Ketentuan Ujian
              </h3>
              <ul className="space-y-2.5 pl-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {exam.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>

            {/* Petunjuk Pengerjaan */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
                <CheckCircle2 className="h-4 w-4 text-blue-500" />
                Petunjuk Teknis Pengerjaan
              </h3>
              <ul className="space-y-2.5 pl-5 list-disc text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {exam.instructions.map((inst, idx) => (
                  <li key={idx}>{inst}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Confirmation, Token & Action Card */}
        <div>
          <div className="sticky top-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isCompleted
                  ? "Status Ujian"
                  : isExpired
                  ? "Waktu Berakhir"
                  : isOngoing
                  ? "Lanjutkan Ujian"
                  : isWaitingRoom
                  ? "Ruang Tunggu Ujian"
                  : isLocked
                  ? "Jadwal Ujian"
                  : "Mulai Pengerjaan Ujian"}
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                {isCompleted
                  ? "Anda telah menyelesaikan sesi ujian ini."
                  : isExpired
                  ? "Batas waktu pengerjaan sesi ujian ini telah berakhir. Anda tidak dapat lagi mengikuti atau memulai ujian ini."
                  : isOngoing
                  ? "Sesi pengerjaan Anda masih aktif, klik tombol di bawah untuk melanjutkan."
                  : isWaitingRoom
                  ? "Pintu ujian akan otomatis dibuka begitu hitung mundur waktu mulai selesai."
                  : isLocked
                  ? "Ujian ini belum dibuka atau telah melewati batas akhir pengerjaan."
                  : exam.tokenRequired
                  ? "Masukkan token dari pengawas dan centang persetujuan untuk mulai."
                  : "Centang persetujuan tata tertib di bawah ini untuk mulai mengerjakan."}
              </p>
            </div>

            {/* Token Verification Field */}
            {!isCompleted && !isExpired && exam.tokenRequired && (
              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 dark:border-blue-500/20 dark:bg-blue-500/10 space-y-2.5">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Token Ujian:
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Masukkan token..."
                    value={tokenInput}
                    onChange={(e) => {
                      setTokenInput(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-bold tracking-wider uppercase text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Token diberikan oleh pengawas atau instruktur ujian sebelum sesi dimulai.
                </p>
              </div>
            )}

            {/* Agreement Checkbox */}
            {!isCompleted && !isExpired && !isOngoing && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
                <input
                  type="checkbox"
                  id="page-agree-checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label
                  htmlFor="page-agree-checkbox"
                  className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none leading-relaxed"
                >
                  Saya telah membaca seluruh tata tertib dan bersedia mengerjakan secara jujur.
                </label>
              </div>
            )}

            {/* Security Notice */}
            <div className="flex items-start gap-2 text-[11px] text-slate-400 dark:text-slate-500">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-slate-400" />
              <span>
                Sistem CBT dilengkapi deteksi aktivitas tab browser dan batas waktu pengerjaan otomatis.
              </span>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* CTA Button */}
            <div>
              {isExpired ? (
                <button
                  type="button"
                  onClick={() => navigate(modulId ? `/student/modul/${modulId}` : "/student/dashboard")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-700 hover:bg-slate-200 transition-all cursor-pointer dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali ke Daftar Ujian
                </button>
              ) : isWaitingRoom ? (
                <button
                  type="button"
                  disabled
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 py-3 text-xs font-bold dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/50 shadow-none select-none"
                >
                  <Clock className="h-3.5 w-3.5 animate-pulse text-blue-500" />
                  <span>Menunggu Waktu Mulai Ujian</span>
                </button>
              ) : isLocked ? (
                <button
                  type="button"
                  disabled
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Ujian Belum Dibuka
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartExam}
                  disabled={!canStart || isStarting}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all ${
                    !canStart || isStarting
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600 shadow-none select-none"
                      : isOngoing
                      ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white cursor-pointer"
                      : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 text-white cursor-pointer"
                  }`}
                >
                  {isStarting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Memulai Sesi Ujian...</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>{isOngoing ? "Lanjutkan Sesi Ujian" : "Mulai Kerjakan Ujian"}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Helper Hint when disabled */}
            {!isCompleted && !isExpired && !isLocked && !isWaitingRoom && !canStart && (
              <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 leading-snug">
                {exam.tokenRequired && !tokenInput.trim() && !agreed
                  ? "Masukkan token dan centang persetujuan untuk mengaktifkan tombol."
                  : exam.tokenRequired && !tokenInput.trim()
                  ? "Masukkan token ujian untuk mengaktifkan tombol."
                  : !agreed
                  ? "Centang persetujuan tata tertib untuk mengaktifkan tombol."
                  : ""}
              </p>
            )}

            {isWaitingRoom && (
              <p className="text-[11px] text-center text-blue-600/80 dark:text-blue-400 leading-snug">
                Anda dapat mengisi token dan menyetujui tata tertib terlebih dahulu selagi menunggu waktu ujian dibuka.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Leaderboard & Hall of Fame Modal */}
      <ExamLeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        examId={exam.id}
        examTitle={exam.title}
      />
    </div>
  );
}

export default StudentExamDetailPage;
