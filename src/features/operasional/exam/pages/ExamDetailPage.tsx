import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Edit2,
  Layers,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  LayoutGrid,
  HelpCircle,
  FilePlus2,
} from "lucide-react";
import { useExam, useExamQuestions } from "../hooks/useExams";
import type { ExamQuestionItem } from "../types/exam.type";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { ExamDetailBanner } from "@/features/operasional/exam-question/components/ExamDetailBanner";
import { ExamQuestionCard } from "../components/detail/ExamQuestionCard";
import { ExamQuestionNumberGrid } from "../components/detail/ExamQuestionNumberGrid";
import {
  Questionnaire,
  QuestionnaireActions,
} from "@/components/ui/questionnaire";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useHasPermission } from "@/hooks/useHasPermission";
import { usePageTitle } from "@/hooks/usePageTitle";
import { NoPermission } from "@/components/ui/no-permission";

export default function ExamDetailPage() {
  const params = useParams<{
    programId?: string;
    modulId?: string;
    examId?: string;
    id?: string;
  }>();
  const [searchParams] = useSearchParams();

  const examId =
    params.examId || params.id || searchParams.get("exam_id") || searchParams.get("id") || "";
  const paramProgramId = params.programId || searchParams.get("program_id") || "";
  const paramModulId = params.modulId || searchParams.get("modul_id") || "";

  // Permissions
  const { hasPermission } = useHasPermission();
  const canShow = hasPermission("exams.show");
  const canUpdate = hasPermission("exams.update");
  const canPickQuestions = hasPermission("exam-questions.create");

  // Fetch Exam Data
  const { data: examResponse, isLoading: isExamLoading } = useExam(examId || undefined);
  const exam = examResponse?.data;

  // Fetch Exam Questions
  const {
    data: questionsResponse,
    isLoading: isQuestionsLoading,
  } = useExamQuestions(examId || undefined);
  const questions: ExamQuestionItem[] = useMemo(() => {
    return questionsResponse?.data || [];
  }, [questionsResponse]);

  usePageTitle(exam ? `Detail Soal Ujian - ${exam.title}` : "Detail Soal Ujian");

  // Resolved Modul & Program
  const actualModulId = paramModulId || exam?.modul_id || exam?.modul?.id || "";
  const { data: modulResponse } = useModul(actualModulId || undefined);
  const modul = modulResponse?.data || exam?.modul;

  const actualProgramId =
    paramProgramId || exam?.program_id || modul?.program_id || exam?.program?.id || "";
  const { data: programResponse } = useProgram(actualProgramId || undefined);
  const program = programResponse?.data || exam?.program;

  // Active question state
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"single" | "all">("single");

  // Navigation handlers
  const handleItemChange = useCallback(
    (newId: string) => {
      const idx = questions.findIndex((q: ExamQuestionItem) => q.id === newId);
      if (idx !== -1) {
        setActiveIndex(idx);
      }
    },
    [questions]
  );

  const goTo = useCallback(
    (index: number) => {
      if (index >= 0 && index < questions.length) {
        setActiveIndex(index);
      }
    },
    [questions.length]
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => Math.min(questions.length - 1, prev + 1));
  }, [questions.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  // Stats calculation
  const totalWeight = useMemo(() => {
    return questions.reduce((sum: number, q: ExamQuestionItem) => sum + (Number(q.weight) || 0), 0);
  }, [questions]);

  const mcCount = useMemo(() => {
    return questions.filter((q: ExamQuestionItem) => q.question.question_type === "multiple_choice").length;
  }, [questions]);

  const essayCount = useMemo(() => {
    return questions.filter((q: ExamQuestionItem) => q.question.question_type === "essay").length;
  }, [questions]);

  const uniqueBanksCount = useMemo(() => {
    const bankIds = new Set(questions.map((q: ExamQuestionItem) => q.question_bank_id).filter(Boolean));
    return bankIds.size;
  }, [questions]);

  const backUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}`;
  const questionPickerUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}/question/${examId}`;
  const editUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}/update/${examId}`;

  if (!canShow) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat detail ujian." />;
  }

  if (isExamLoading && !exam) {
    return (
      <div className="flex flex-col gap-6">
        <TableSkeleton rowCount={6} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to={backUrl}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Detail Ujian
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              {exam?.title ? `Daftar butir soal pada ujian "${exam.title}"` : "Daftar butir soal ujian"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canPickQuestions && (
            <Link
              to={questionPickerUrl}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2.5 text-[13px] font-semibold text-indigo-700 dark:text-indigo-300 transition-all hover:bg-indigo-100 dark:hover:bg-indigo-900/50 active:scale-[0.98] cursor-pointer shadow-xs"
            >
              <FilePlus2 className="h-4 w-4" />
              Kelola / Ambil Bank Soal
            </Link>
          )}
          {canUpdate && (
            <Link
              to={editUrl}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer shadow-xs"
            >
              <Edit2 className="h-4 w-4" />
              Edit Ujian
            </Link>
          )}
        </div>
      </div>

      {/* Exam Detail Banner */}
      <ExamDetailBanner exam={exam} modul={modul} program={program} />

      {/* Summary Statistics Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Total Soal */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Total Soal
                </span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {questions.length} Butir
                </span>
              </div>
            </div>

            {/* Total Bobot */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0 border border-amber-100 dark:border-amber-900/50">
                <Award className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Total Bobot
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-slate-800 dark:text-slate-200">
                    {totalWeight}
                  </span>
                  <span className="text-xs text-slate-400">/ 100 Poin</span>
                </div>
              </div>
            </div>

            {/* Komposisi Soal */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 shrink-0 border border-violet-100 dark:border-violet-900/50">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Komposisi
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 dark:text-violet-400">
                    {mcCount} PG
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                    {essayCount} Essay
                  </span>
                </div>
              </div>
            </div>

            {/* Sumber Bank Soal */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0 border border-slate-200 dark:border-slate-700">
                <Layers className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Bank Soal Digunakan
                </span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-200">
                  {uniqueBanksCount} Bank Soal
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {isQuestionsLoading && questions.length === 0 ? (
        <TableSkeleton rowCount={4} />
      ) : questions.length === 0 ? (
        /* Empty State */
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center gap-3.5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
              <HelpCircle className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Belum Ada Soal dalam Ujian Ini
              </h3>
              <p className="text-xs text-slate-400 max-w-md mt-1">
                Ujian ini belum memiliki butir soal yang dihubungkan. Silakan pilih dan ambil butir soal dari bank soal yang tersedia.
              </p>
            </div>
            {canPickQuestions && (
              <Link
                to={questionPickerUrl}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500 active:scale-[0.98] cursor-pointer shadow-md shadow-indigo-600/20 mt-2"
              >
                <FilePlus2 className="h-4 w-4" />
                Ambil Bank Soal Sekarang
              </Link>
            )}
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {/* View Mode Toggle Header */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              <span>Daftar Butir Pertanyaan ({questions.length})</span>
            </div>

            <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode("single")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "single"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Navigasi Per Soal
              </button>
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === "all"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Semua Soal (Scroll)
              </button>
            </div>
          </div>

          {/* View Mode 1: Single Question with Number Grid */}
          {viewMode === "single" && (
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
              {/* Left sticky number grid */}
              <div className="lg:sticky lg:top-6 order-2 lg:order-1">
                <ExamQuestionNumberGrid
                  questions={questions}
                  activeIndex={activeIndex}
                  onSelect={goTo}
                />
              </div>

              {/* Right active question card using Questionnaire */}
              <div className="flex flex-col gap-4 order-1 lg:order-2 min-w-0">
                <Questionnaire
                  item={questions[activeIndex]?.id}
                  onItemChange={handleItemChange}
                  className="w-full"
                >
                  {/* Navigator toolbar card */}
                  <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
                    <div className="flex items-center justify-between px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            Soal {activeIndex + 1}
                            <span className="text-slate-400 font-normal">
                              {" "}
                              / {questions.length}
                            </span>
                          </h4>
                          <p className="text-[11.5px] text-slate-400">
                            Gunakan tombol atau panah keyboard ← → untuk navigasi
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={goPrev}
                          disabled={activeIndex === 0}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          title="Soal Sebelumnya (←)"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          disabled={activeIndex === questions.length - 1}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          title="Soal Berikutnya (→)"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </Card>

                  {/* All Question Cards rendered inside Questionnaire so they are all registered */}
                  {questions.map((item, idx) => (
                    <ExamQuestionCard
                      key={item.id}
                      item={item}
                      index={idx}
                      isAllView={false}
                    />
                  ))}

                  {/* Bottom Actions toolbar */}
                  <QuestionnaireActions>
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={activeIndex === 0}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Soal Sebelumnya
                    </button>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums">
                      {activeIndex + 1} dari {questions.length}
                    </span>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={activeIndex === questions.length - 1}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Soal Selanjutnya
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </QuestionnaireActions>
                </Questionnaire>
              </div>
            </div>
          )}

          {/* View Mode 2: All Questions Scroll View */}
          {viewMode === "all" && (
            <div className="flex flex-col gap-4">
              {questions.map((item, idx) => (
                <ExamQuestionCard
                  key={item.id}
                  item={item}
                  index={idx}
                  isAllView={true}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
