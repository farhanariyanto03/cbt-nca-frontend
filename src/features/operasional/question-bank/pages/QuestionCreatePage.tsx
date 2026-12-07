import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useQuestionBankById } from "../hooks/useQuestionBanks";
import { useCreateQuestion } from "../hooks/useQuestions";
import { QuestionForm } from "../components/form/QuestionForm";
import type { QuestionFormValues } from "../schemas/question.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function QuestionCreatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("questions.create");

  const { data: qbResponse, isLoading: isLoadingQb } = useQuestionBankById(id);
  const qb = qbResponse?.data;
  usePageTitle(qb ? `Tambah Soal - ${qb.name}` : "Tambah Soal");

  const createQuestionMutation = useCreateQuestion();
  const isPending = createQuestionMutation.isPending;

  const handleSubmit = (formData: QuestionFormValues) => {
    if (!id) return;

    createQuestionMutation.mutate(
      {
        question_bank_id: id,
        question_type: formData.question_type,
        difficulty: formData.difficulty,
        question: formData.question,
        discussion: formData.discussion || null,
        answer: formData.answer || null,
      },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Butir soal berhasil ditambahkan ke Bank Soal.");
          showSuccessToast("Soal berhasil ditambahkan");
          navigate(`/operasional/question-bank/${id}`);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan butir soal.");
          showErrorToast(apiMessage || "Gagal menambahkan butir soal");
        },
      }
    );
  };

  if (!canCreate) {
    return <NoPermission description="Anda tidak memiliki izin untuk menambah butir soal." />;
  }

  if (isLoadingQb) {
    return <FormSkeleton />;
  }

  if (!id || !qb) {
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

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/*  Page Header  */}
      <div className="flex items-center gap-4">
        <Link
          to={`/operasional/question-bank/${id}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Tambah Soal Baru
          </h1>
          <p className="text-[13px] text-slate-400">
            Bank Soal: <span className="font-semibold text-slate-600 dark:text-slate-300">{qb.name}</span>
          </p>
        </div>
      </div>

      {/*  Form  */}
      <QuestionForm
        questionBankId={id}
        onSubmit={handleSubmit}
        isPending={isPending}
        isEditMode={false}
        backUrl={`/operasional/question-bank/${id}`}
      />
    </div>
  );
}
