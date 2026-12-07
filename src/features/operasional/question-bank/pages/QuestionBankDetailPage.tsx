import { useState, useCallback, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Layers,
  CheckCircle2,
  FileText,
  ListChecks,
  Table2,
  ChevronLeft,
  ChevronRight,
  Plus,
  FileSpreadsheet,
  Globe,
  Lock,
  Loader2,
} from "lucide-react";
import {
  useQuestionBankById,
  useUpdateQuestionBankStatus,
} from "../hooks/useQuestionBanks";
import { useDeleteQuestion } from "../hooks/useQuestions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { DetailSkeleton } from "../components/detail/DetailSkeleton";
import { QuestionCard } from "../components/detail/QuestionCard";
import { QuestionNumberGrid } from "../components/detail/QuestionNumberGrid";
import { ImportQuestionModal } from "../components/modal/ImportQuestionModal";
import {
  showConfirmation,
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { Question } from "../types/question.types";

export default function QuestionBankDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canView =
    hasPermission("questions.show") ||
    hasPermission("questions.list") ||
    hasPermission("question-banks.list");
  const canCreate = hasPermission("questions.create");
  const canUpdate = hasPermission("questions.update");
  const canDelete = hasPermission("questions.delete");

  const { data: apiResponse, isLoading } = useQuestionBankById(id);
  const deleteQuestionMutation = useDeleteQuestion();
  const updateStatusMutation = useUpdateQuestionBankStatus();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const detail = apiResponse?.data;
  const questions = detail?.questions ?? [];
  usePageTitle(detail ? `Detail Bank Soal - ${detail.name}` : "Detail Bank Soal");

  const handleToggleStatus = async () => {
    if (!id || !detail) return;
    const currentStatus = (detail.status || "draft").toLowerCase();
    const nextStatus = currentStatus === "public" ? "draft" : "public";
    const nextStatusLabel = nextStatus === "public" ? "Publikasikan" : "Jadikan Draft";
    const message =
      nextStatus === "public"
        ? `Apakah Anda yakin ingin mempublikasikan bank soal "${detail.name}"? Bank soal yang berstatus public dapat digunakan untuk modul ujian.`
        : `Apakah Anda yakin ingin mengubah status bank soal "${detail.name}" menjadi draft?`;

    const result = await showConfirmation(
      `${nextStatusLabel} Bank Soal`,
      message,
      `Ya, ${nextStatusLabel}`,
      "Batal",
      "question"
    );

    if (result.isConfirmed) {
      updateStatusMutation.mutate(
        { id, status: nextStatus },
        {
          onSuccess: () => {
            showSuccessAlert(
              "Berhasil!",
              `Status bank soal "${detail.name}" berhasil diubah menjadi ${nextStatus}.`
            );
            showSuccessToast(`Status berhasil diubah menjadi ${nextStatus}`);
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal mengubah status bank soal.");
            showErrorToast(apiMessage || "Gagal mengubah status bank soal");
          },
        }
      );
    }
  };

  const goTo = useCallback(
    (idx: number) => {
      if (idx >= 0 && idx < questions.length) {
        setActiveIndex(idx);
      }
    },
    [questions.length]
  );

  const goPrev = useCallback(() => goTo(activeIndex - 1), [goTo, activeIndex]);
  const goNext = useCallback(() => goTo(activeIndex + 1), [goTo, activeIndex]);

  const handleEditQuestion = (q: Question) => {
    if (!id) return;
    navigate(`/operasional/question-bank/${id}/question/update/${q.id}`);
  };

  const handleDeleteQuestion = async (q: Question) => {
    if (!id) return;

    const result = await showConfirmation(
      "Hapus Butir Soal?",
      `Apakah Anda yakin ingin menghapus butir soal nomor ${activeIndex + 1}? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (!result.isConfirmed) return;

    deleteQuestionMutation.mutate(
      { id: q.id, questionBankId: id },
      {
        onSuccess: () => {
          showSuccessAlert("Terhapus!", "Butir soal berhasil dihapus.");
          showSuccessToast("Soal berhasil dihapus");
          if (activeIndex >= questions.length - 1) {
            setActiveIndex(Math.max(0, questions.length - 2));
          }
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus butir soal.");
          showErrorToast(apiMessage || "Gagal menghapus butir soal");
        },
      }
    );
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  if (!canView) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat detail bank soal dan butir soal." />;
  }

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!detail) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <BookOpen className="h-12 w-12 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Bank Soal tidak ditemukan.
        </p>
        <Link
          to="/operasional/question-bank"
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar
        </Link>
      </div>
    );
  }

  const multipleChoiceCount = questions.filter(
    (q: Question) => q.question_type === "multiple_choice"
  ).length;
  const complexCount = questions.filter(
    (q: Question) => q.question_type === "multiple_choice_complex"
  ).length;
  const matrixCount = questions.filter(
    (q: Question) => q.question_type === "matrix"
  ).length;
  const essayCount = questions.filter(
    (q: Question) => q.question_type === "essay"
  ).length;

  const currentQuestion = questions[activeIndex];

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/*  Page Header  */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/operasional/question-bank"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {detail.name}
            </h1>
            <p className="text-[13px] text-slate-400">
              Preview bank soal dan butir pertanyaan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canUpdate && (
            <Button
              type="button"
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={handleToggleStatus}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-4.5 text-[13px] font-semibold transition-all active:scale-[0.98] cursor-pointer shadow-xs",
                (detail.status || "draft").toLowerCase() === "public"
                  ? "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                  : "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
              )}
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (detail.status || "draft").toLowerCase() === "public" ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              {(detail.status || "draft").toLowerCase() === "public"
                ? "Jadikan Draft"
                : "Publikasikan"}
            </Button>
          )}

          {canCreate && (
            <>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-2.5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400 transition-all hover:bg-emerald-100 dark:hover:bg-emerald-900/50 active:scale-[0.98] cursor-pointer shadow-xs shrink-0"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Import Soal Excel
              </button>
              <Link
                to={`/operasional/question-bank/${id}/question/create`}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer shadow-xs shrink-0"
              >
                <Plus className="h-4 w-4" />
                Soal
              </Link>
            </>
          )}
        </div>
      </div>

      {/*  Info Summary Card  */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
        <CardContent className="p-5">
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            {/* Modul */}
            {detail.modul?.name && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Modul
                  </span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {detail.modul.name}
                  </span>
                </div>
              </div>
            )}

            {/* Status */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Status
                </span>
                {(() => {
                  const status = (detail.status || "draft").toLowerCase();
                  const isPublic = status === "public";
                  if (canUpdate) {
                    return (
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        disabled={updateStatusMutation.isPending}
                        onClick={handleToggleStatus}
                        title={`Klik untuk mengubah status menjadi ${isPublic ? "draft" : "public"}`}
                        className={cn(
                          "mt-0.5 h-6 px-2.5 rounded-md text-[10.5px] font-semibold capitalize border transition-all cursor-pointer",
                          isPublic
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                            : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800"
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full mr-1",
                            isPublic ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                          )}
                        />
                        {status}
                      </Button>
                    );
                  }
                  const badgeClass = isPublic
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800";
                  return (
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${badgeClass}`}
                    >
                      {status}
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Total soal */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Total Soal
                </span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {questions.length} butir
                </span>
              </div>
            </div>

            {/* Breakdown */}
            {questions.length > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Rincian
                  </span>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    {multipleChoiceCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800 px-2 py-0.5 text-[10.5px] font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        {multipleChoiceCount} PG
                      </span>
                    )}
                    {complexCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800 px-2 py-0.5 text-[10.5px] font-semibold">
                        <ListChecks className="h-3 w-3" />
                        {complexCount} PG Kompleks
                      </span>
                    )}
                    {matrixCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-400 dark:border-teal-800 px-2 py-0.5 text-[10.5px] font-semibold">
                        <Table2 className="h-3 w-3" />
                        {matrixCount} Matriks
                      </span>
                    )}
                    {essayCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-md border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800 px-2 py-0.5 text-[10.5px] font-semibold">
                        <FileText className="h-3 w-3" />
                        {essayCount} Essay
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/*  Questions Section — Navigator  */}
      {questions.length === 0 ? (
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
          <div className="flex flex-col items-center justify-center py-16 gap-3.5">
            <BookOpen className="h-10 w-10 text-slate-300 dark:text-slate-600" />
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Belum ada butir soal dalam bank soal ini.
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Mulai tambahkan butir pertanyaan atau impor dari file Excel.
              </p>
            </div>
            {canCreate && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-2.5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400 transition-all hover:bg-emerald-100 dark:hover:bg-emerald-900/50 active:scale-[0.98] cursor-pointer shadow-xs"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Import Soal Excel
                </button>
                <Link
                  to={`/operasional/question-bank/${id}/question/create`}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Soal Pertama
                </Link>
              </div>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-4 items-start">
          {/* Left: Number grid (sticky on desktop) */}
          <div className="lg:sticky lg:top-6 order-2 lg:order-1">
            <QuestionNumberGrid
              questions={questions}
              activeIndex={activeIndex}
              onSelect={goTo}
            />
          </div>

          {/* Right: Active question + navigation */}
          <div className="flex flex-col gap-4 order-1 lg:order-2">
            {/* Navigation bar */}
            <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
              <div className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-[15px] font-bold text-slate-900 dark:text-slate-100">
                      Soal {activeIndex + 1}
                      <span className="text-slate-400 font-normal"> / {questions.length}</span>
                    </CardTitle>
                    <CardDescription className="text-[11.5px] text-slate-400">
                      Gunakan tombol atau panah ← → untuk navigasi
                    </CardDescription>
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

            {/* Active question card */}
            {currentQuestion && (
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                index={activeIndex}
                onEdit={canUpdate ? handleEditQuestion : undefined}
                onDelete={canDelete ? handleDeleteQuestion : undefined}
              />
            )}

            {/* Bottom navigation */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={goPrev}
                disabled={activeIndex === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              <span className="text-[12px] font-semibold text-slate-400 tabular-nums">
                {activeIndex + 1} / {questions.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                disabled={activeIndex === questions.length - 1}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Import Soal Excel */}
      <ImportQuestionModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        questionBankId={id || ""}
        questionBankName={detail?.name}
      />
    </div>
  );
}

