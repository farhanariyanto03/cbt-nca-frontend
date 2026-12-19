import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  FileText,
  GraduationCap,
  Radio,
  Award,
  ArrowRight,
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
import {
  ExamWaitingRoomCard,
  ExamLeaderboardView,
  ExamActionSidebarCard,
} from "../components/exam";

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
  const canViewResult = Boolean(exam.showResult ?? rawExam?.show_result);
  const canViewDiscussion = Boolean(exam.showDiscussion ?? rawExam?.show_discussion);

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

      {/* Inline Exam Leaderboard (Placed right below Exam Header Card) */}
      {isCompleted && canViewLeaderboard && (
        <ExamLeaderboardView examId={exam.id} examTitle={exam.title} />
      )}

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

          {/* Hasil & Pembahasan Ujian Card (If completed and enabled) */}
          {isCompleted && (canViewResult || canViewDiscussion) && (
            <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-white to-blue-50/60 p-6 shadow-xs dark:border-emerald-500/20 dark:from-emerald-950/20 dark:via-slate-900 dark:to-blue-950/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                    {canViewResult ? <Award className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {canViewResult && canViewDiscussion
                        ? "Hasil & Pembahasan Ujian"
                        : canViewResult
                        ? "Hasil Ujian Anda"
                        : "Pembahasan Ujian Tersedia"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {canViewResult && exam.score !== undefined
                        ? `Nilai akhir yang Anda peroleh pada ujian ini adalah ${exam.score} / 100.`
                        : "Anda dapat meninjau kembali soal, jawaban Anda, dan pembahasan lengkap."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {canViewResult && exam.score !== undefined && (
                    <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-2 text-center dark:border-emerald-500/30 dark:bg-slate-900">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Nilai
                      </span>
                      <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                        {exam.score}
                      </span>
                    </div>
                  )}
                  {canViewDiscussion && (
                    <button
                      type="button"
                      onClick={() => navigate(discussionUrl)}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-500/20 hover:bg-blue-700 transition-all cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Lihat Pembahasan</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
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
        <ExamActionSidebarCard
          isCompleted={isCompleted}
          isExpired={isExpired}
          isOngoing={isOngoing}
          isWaitingRoom={isWaitingRoom}
          isLocked={isLocked}
          tokenRequired={Boolean(exam.tokenRequired)}
          tokenInput={tokenInput}
          onTokenChange={(val) => {
            setTokenInput(val);
            setErrorMsg(null);
          }}
          agreed={agreed}
          onAgreedChange={setAgreed}
          errorMsg={errorMsg}
          canStart={canStart}
          isStarting={isStarting}
          showResult={canViewResult}
          showDiscussion={canViewDiscussion}
          score={exam.score}
          onStartExam={handleStartExam}
          onViewDiscussion={() => navigate(discussionUrl)}
          onBackToList={() =>
            navigate(modulId ? `/student/modul/${modulId}` : "/student/dashboard")
          }
        />
      </div>
    </div>
  );
}

export default StudentExamDetailPage;
