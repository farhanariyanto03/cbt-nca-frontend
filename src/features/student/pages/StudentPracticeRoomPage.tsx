import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { showErrorAlert, showConfirmation } from "@/components/ui/sweet-alert";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  XCircle,
  Award,
} from "lucide-react";
import {
  usePracticeSession,
  useCheckAnswer,
  useFinishPractice,
  useStartPractice,
} from "../hooks/usePractice";
import { PracticeQuestionItem } from "../components/practice/PracticeQuestionItem";
import { PracticeQuestionNavigator } from "../components/practice/PracticeQuestionNavigator";
import { PracticeFinishModal } from "../components/practice/PracticeFinishModal";
import {
  PRACTICE_DIFFICULTY_META,
  type StudentPracticeAnswerItem,
} from "../types/practice.types";

export function StudentPracticeRoomPage() {
  const { practiceId } = useParams<{ practiceId: string }>();
  const navigate = useNavigate();

  const { data: session, isLoading, error } = usePracticeSession(practiceId);
  const checkAnswerMutation = useCheckAnswer(practiceId || "");
  const finishPracticeMutation = useFinishPractice(practiceId || "");
  const startPracticeMutation = useStartPractice();

  const [activeIndex, setActiveIndex] = useState(0);
  const [showFinishModal, setShowFinishModal] = useState(false);

  const answers: StudentPracticeAnswerItem[] = session?.answers ?? [];
  const currentAnswer = answers[activeIndex];
  const totalQuestions = answers.length;
  const isCompleted = session?.status === "completed";

  // If completed and not opened yet, show finish modal initially if desired
  useEffect(() => {
    if (session?.status === "completed") {
      // Allow reviewing
    }
  }, [session?.status]);

  const handleCheckAnswer = async (selectedAnswer: any) => {
    if (!practiceId || !currentAnswer) return;

    try {
      await checkAnswerMutation.mutateAsync({
        answer_id: currentAnswer.id,
        question_id: currentAnswer.question_id,
        question_number: currentAnswer.question_number,
        selected_answer: selectedAnswer,
      });
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Mengirim Jawaban",
        `Gagal mengirim jawaban: ${String(err)}`
      );
    }
  };

  const handleFinish = async () => {
    if (!practiceId) return;

    const unansweredCount = answers.filter((a: StudentPracticeAnswerItem) => !a.is_answered).length;

    const res = await showConfirmation(
      "Selesaikan Sesi Latihan?",
      unansweredCount > 0
        ? `Masih ada ${unansweredCount} butir soal yang belum Anda periksa. Apakah Anda yakin ingin mengakhiri latihan sekarang?`
        : "Semua soal telah Anda kerjakan. Apakah Anda ingin mengakhiri latihan dan melihat rekapitulasi nilai?",
      "Ya, Selesaikan",
      "Kembali Latihan",
      "question"
    );

    if (!res.isConfirmed) return;

    try {
      await finishPracticeMutation.mutateAsync();
      setShowFinishModal(true);
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Menyelesaikan Latihan",
        `Gagal menyelesaikan latihan: ${String(err)}`
      );
    }
  };

  const handleRetry = async () => {
    if (!session?.practice.modul_id && !session?.practice.question_bank_id) return;
    setShowFinishModal(false);

    try {
      const newSession = await startPracticeMutation.mutateAsync({
        modul_id: session.practice.modul_id,
        question_bank_id: session.practice.question_bank_id ?? undefined,
        difficulty: session.difficulty || session.practice.difficulty,
        force_new: true,
        limit: session.practice.question_limit,
        random: true,
      });
      setActiveIndex(0);
      navigate(`/student/practices/${newSession.practice.id}`);
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Memulai Ulang",
        `Gagal memulai ulang: ${String(err)}`
      );
    }
  };

  const handleNextStage = async () => {
    if (!session?.practice.modul_id || !session.next_difficulty) return;
    setShowFinishModal(false);

    try {
      const newSession = await startPracticeMutation.mutateAsync({
        modul_id: session.practice.modul_id,
        difficulty: session.next_difficulty,
        force_new: true,
        random: true,
      });
      setActiveIndex(0);
      navigate(`/student/practices/${newSession.practice.id}`);
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Membuka Tahap Berikutnya",
        `Gagal memulai tahap berikutnya: ${String(err)}`
      );
    }
  };

  const handleBack = async () => {
    if (session?.status === "ongoing") {
      const result = await showConfirmation(
        "Keluar dari Latihan?",
        "Progres latihan Anda tersimpan otomatis dan dapat dilanjutkan kapan saja.",
        "Ya, Keluar",
        "Lanjut Mengerjakan",
        "info"
      );

      if (result.isConfirmed) {
        navigate("/student/practices");
      }
    } else {
      navigate("/student/practices");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
          <span className="text-sm font-semibold text-slate-500">
            Menyiapkan lembar latihan...
          </span>
        </div>
      </div>
    );
  }

  if (error || !session || answers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-3">
          <XCircle className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Sesi Latihan Tidak Ditemukan
        </h3>
        <p className="mt-1 text-xs text-slate-400 max-w-sm">
          Sesi latihan ini tidak tersedia atau Anda tidak memiliki akses.
        </p>
        <button
          onClick={() => navigate("/student/practices")}
          className="mt-5 rounded-2xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 cursor-pointer"
        >
          Kembali ke Daftar Latihan
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {/* Top Sticky Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Left: Back Button & Practice Info */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={handleBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 truncate max-w-[150px]">
                  {session.practice.modul_name || "Materi Pelajaran"}
                </span>
                {(() => {
                  const diffKey = session.difficulty || session.practice.difficulty || "easy";
                  const diffMeta = PRACTICE_DIFFICULTY_META[diffKey] || PRACTICE_DIFFICULTY_META.easy;
                  return (
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10.5px] font-bold ${diffMeta.badgeClass}`}
                    >
                      {diffMeta.label}
                    </span>
                  );
                })()}
                {isCompleted ? (
                  <span className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                    Selesai
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10.5px] font-bold text-amber-600 dark:text-amber-400">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
                    </span>
                    Sedang Berjalan
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                {session.practice.question_bank_name || "Latihan Mandiri"}
              </h2>
            </div>
          </div>

          {/* Right: Quick Score & Points + Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 border border-slate-100 dark:border-slate-800">
              <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <div className="text-xs flex items-center gap-2">
                <span>
                  <span className="text-slate-400">Nilai: </span>
                  <strong className="text-slate-900 dark:text-slate-100 font-bold">
                    {session.score}
                  </strong>
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>
                  <span className="text-slate-400">Poin: </span>
                  <strong className="text-blue-600 dark:text-blue-400 font-bold">
                    {(session.points ?? 0).toLocaleString("id-ID")}
                  </strong>
                </span>
              </div>
            </div>

            {isCompleted ? (
              <button
                onClick={() => setShowFinishModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition cursor-pointer"
              >
                <Award className="h-4 w-4" />
                <span>Lihat Rekap Nilai</span>
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={finishPracticeMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-800 transition dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer disabled:opacity-50"
              >
                <Flag className="h-4 w-4" />
                <span>
                  {finishPracticeMutation.isPending
                    ? "Menyimpan..."
                    : "Selesaikan"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Practice Workspace: 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Question Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {currentAnswer && (
            <PracticeQuestionItem
              key={currentAnswer.id}
              item={currentAnswer}
              totalQuestions={totalQuestions}
              onCheckAnswer={handleCheckAnswer}
              isChecking={checkAnswerMutation.isPending}
            />
          )}

          {/* Bottom Prev / Next Navigation Controls (Matches ExamQuestionView) */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
              disabled={activeIndex === 0}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            <span className="text-xs font-semibold text-slate-400 tabular-nums">
              {activeIndex + 1} dari {totalQuestions}
            </span>

            <div className="flex items-center gap-2">
              {!isCompleted &&
                answers.length > 0 &&
                answers.every((a: StudentPracticeAnswerItem) => a.is_answered) &&
                activeIndex < totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={finishPracticeMutation.isPending}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-colors cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Selesai Latihan</span>
                  </button>
                )}

              {activeIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => Math.min(totalQuestions - 1, prev + 1))
                  }
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : !isCompleted ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-colors cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Selesai Latihan</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFinishModal(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-colors cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  <span>Rekap Hasil</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Navigator & Stats */}
        <div className="lg:col-span-4">
          <PracticeQuestionNavigator
            answers={answers}
            activeIndex={activeIndex}
            isCompleted={isCompleted}
            onSelectIndex={(idx) => setActiveIndex(idx)}
            onFinish={isCompleted ? () => setShowFinishModal(true) : handleFinish}
            isFinishing={finishPracticeMutation.isPending}
          />
        </div>
      </div>

      {/* Completion Modal */}
      <PracticeFinishModal
        session={session}
        isOpen={showFinishModal}
        onClose={() => setShowFinishModal(false)}
        onRetry={handleRetry}
        onNextStage={session.next_difficulty ? handleNextStage : undefined}
        onBackToList={() => navigate("/student/practices")}
      />
    </div>
  );
}

export default StudentPracticeRoomPage;
