import { ArrowLeft, Award, CheckCircle2, Clock, FileText, HelpCircle, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import type { StudentExamSessionData } from "@/features/operasional/exam/types/exam.type";

interface DiscussionSummaryHeaderProps {
  sessionData: StudentExamSessionData;
  backUrl: string;
  modulName?: string;
  programName?: string;
}

export function DiscussionSummaryHeader({
  sessionData,
  backUrl,
  modulName,
  programName,
}: DiscussionSummaryHeaderProps) {
  const { exam, answers } = sessionData;
  const showResult = Boolean(exam.show_result);

  const totalQuestions = answers.length;
  const answeredCount = answers.filter((a) => a.is_answered).length;
  const correctCount = answers.filter((a) => a.is_correct === true).length;
  const wrongCount = answers.filter(
    (a) => a.is_answered && a.is_correct === false && a.question_type !== "essay"
  ).length;

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={backUrl}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            title="Kembali ke Detail Ujian"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-2 py-0.5 text-[10.5px] font-semibold text-blue-700 dark:text-blue-300">
                {programName || exam.program?.name || "CBT Exam"}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {modulName || exam.modul?.name || "Modul Pembelajaran"}
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-black text-slate-900 dark:text-slate-100 mt-1">
              Pembahasan: {exam.title}
            </h1>
          </div>
        </div>

        {/* Score Badge (if show_result) */}
        {showResult && sessionData.score !== null && sessionData.score !== undefined && (
          <div className="flex items-center gap-3 self-start md:self-auto rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Nilai Akhir
              </span>
              <p className="text-xl font-black text-emerald-900 dark:text-emerald-100 leading-none mt-0.5">
                {sessionData.score}{" "}
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Poin
                </span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stats Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10.5px] font-medium text-slate-400">Total Soal</span>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {totalQuestions} Butir
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300 text-xs font-bold">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10.5px] font-medium text-slate-400">Dijawab</span>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {answeredCount} / {totalQuestions}
            </p>
          </div>
        </div>

        {showResult ? (
          <>
            <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10.5px] font-medium text-emerald-600 dark:text-emerald-400">
                  Jawaban Benar
                </span>
                <p className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                  {correctCount} Soal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 text-xs font-bold">
                <XCircle className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[10.5px] font-medium text-rose-600 dark:text-rose-400">
                  Jawaban Salah
                </span>
                <p className="text-sm font-bold text-rose-800 dark:text-rose-200">
                  {wrongCount} Soal
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-2 flex items-center gap-2 rounded-2xl bg-slate-50 dark:bg-slate-800/40 p-3 text-xs text-slate-500">
            <HelpCircle className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Kunci dan skor disembunyikan sesuai pengaturan pengajar.</span>
          </div>
        )}
      </div>
    </div>
  );
}
