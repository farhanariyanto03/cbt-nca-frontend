import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, BookOpen, CheckCircle2, Filter, Lock, XCircle } from "lucide-react";
import { useStudentExamSession } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import usePageTitle from "@/hooks/usePageTitle";
import { DiscussionSummaryHeader } from "../components/discussion/DiscussionSummaryHeader";
import { DiscussionQuestionCard } from "../components/discussion/DiscussionQuestionCard";
import type { StudentSessionAnswer, StudentExamSessionData } from "@/features/operasional/exam/types/exam.type";

export function StudentExamDiscussionPage() {
  usePageTitle("Pembahasan Ujian");
  const { modulId, examId } = useParams<{ modulId?: string; examId?: string }>();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState<"all" | "correct" | "wrong">("all");

  const { data: modulResponse } = useModul(modulId);
  const { data: sessionResponse, isLoading, error } = useStudentExamSession(examId);

  const sessionData: StudentExamSessionData | undefined = sessionResponse?.data;
  const answers: StudentSessionAnswer[] = sessionData?.answers || [];
  const backUrl = modulId && examId
    ? `/student/modul/${modulId}/exam/${examId}`
    : "/student/dashboard";

  const showResult = Boolean(sessionData?.exam?.show_result);

  const { correctCount, wrongCount } = useMemo(() => {
    if (!answers.length) return { correctCount: 0, wrongCount: 0 };
    let correct = 0;
    let wrong = 0;
    for (const a of answers) {
      if (a.is_correct === true) correct++;
      else if (a.is_correct === false && a.question_type !== "essay") wrong++;
    }
    return { correctCount: correct, wrongCount: wrong };
  }, [answers]);

  const filteredAnswers: StudentSessionAnswer[] = useMemo(() => {
    if (!answers.length) return [];
    if (activeFilter === "correct") {
      return answers.filter((a: StudentSessionAnswer) => a.is_correct === true);
    }
    if (activeFilter === "wrong") {
      return answers.filter(
        (a: StudentSessionAnswer) => a.is_correct === false && a.question_type !== "essay"
      );
    }
    return answers;
  }, [answers, activeFilter]);

  if (isLoading) {
    return (
      <div className="w-full space-y-6 animate-pulse pb-12">
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-800" />
        <div className="space-y-4">
          <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto mb-4">
          <AlertCircle className="h-7 w-7 text-rose-500" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Gagal Memuat Pembahasan
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Terjadi kesalahan saat memuat lembar pembahasan ujian. Silakan coba kembali.
        </p>
        <button
          onClick={() => navigate(backUrl)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Detail Ujian
        </button>
      </div>
    );
  }

  // Guard: if exam not completed
  if (sessionData.status !== "completed") {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 mx-auto mb-4 border border-amber-200 dark:border-amber-800">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Ujian Belum Selesai
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Pembahasan soal hanya dapat diakses setelah Anda menyelesaikan dan mengirim lembar jawaban ujian.
        </p>
        <button
          onClick={() => navigate(backUrl)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Detail Ujian
        </button>
      </div>
    );
  }

  // Guard: if show_discussion is false
  if (!sessionData.exam?.show_discussion) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto mb-4">
          <BookOpen className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Pembahasan Tidak Tersedia
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
          Pengajar tidak mengaktifkan fitur pembahasan untuk ujian ini. Silakan hubungi pengajar Anda untuk informasi lebih lanjut.
        </p>
        <button
          onClick={() => navigate(backUrl)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Detail Ujian
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-16">
      {/* Header Summary Card */}
      <DiscussionSummaryHeader
        sessionData={sessionData}
        backUrl={backUrl}
        modulName={modulResponse?.data?.name}
        programName={modulResponse?.data?.program?.name}
      />

      {/* Filter Bar */}
      {showResult && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          <span className="flex items-center gap-1.5 px-3 text-xs font-medium text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            Filter:
          </span>
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              activeFilter === "all"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            Semua ({answers?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("correct")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              activeFilter === "correct"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
            }`}
          >
            <CheckCircle2 className="h-3 w-3" />
            Benar ({correctCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("wrong")}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              activeFilter === "wrong"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            }`}
          >
            <XCircle className="h-3 w-3" />
            Salah ({wrongCount})
          </button>
        </div>
      )}

      {/* Question Cards Full-Width List */}
      <div className="w-full space-y-4">
        {filteredAnswers.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center text-slate-400 dark:border-slate-800 dark:bg-slate-900">
            <BookOpen className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm font-medium">Tidak ada butir soal pada filter ini.</p>
          </div>
        ) : (
          filteredAnswers.map((ans: StudentSessionAnswer) => (
            <DiscussionQuestionCard
              key={ans.id || ans.question_number}
              item={ans}
              showResult={showResult}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default StudentExamDiscussionPage;
