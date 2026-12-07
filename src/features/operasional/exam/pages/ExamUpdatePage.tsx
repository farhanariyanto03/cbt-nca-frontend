import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { useExamById, useUpdateExam } from "../hooks/useExams";
import { ExamForm } from "../components/form/ExamForm";
import type { ExamFormValues } from "../schemas/exam.schema";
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

export default function ExamUpdatePage() {
  const { programId, modulId, id } = useParams<{
    programId?: string;
    modulId?: string;
    id?: string;
  }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("exams.update");

  const { data: examResponse, isLoading: isLoadingExam } = useExamById(id);
  const examData = examResponse?.data;
  usePageTitle(examData ? `Ubah Ujian - ${examData.title}` : "Ubah Ujian");

  const actualProgramId = programId || examData?.program_id || examData?.modul?.program_id;
  const actualModulId = modulId || examData?.modul_id;

  const backUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}`;

  const { mutate: updateExamMutate, isPending } = useUpdateExam();

  const onSubmit = (formData: ExamFormValues) => {
    if (!id) return;

    updateExamMutate(
      { id, payload: formData },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Informasi ujian berhasil diperbarui.");
          showSuccessToast("Ujian berhasil diperbarui");
          navigate(backUrl);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui ujian.");
          showErrorToast(apiMessage || "Gagal memperbarui ujian");
        },
      }
    );
  };

  if (!canUpdate) {
    return <NoPermission description="Anda tidak memiliki izin untuk mengubah data ujian." />;
  }

  if (isLoadingExam) {
    return <FormSkeleton />;
  }

  if (!id || !examData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <ClipboardCheck className="h-12 w-12 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Data Ujian tidak ditemukan.
        </p>
        <Link
          to={backUrl}
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar ujian
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Ubah Ujian
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui jadwal waktu, modul, dan fitur pelaksanaan ujian
          </p>
        </div>
      </div>

      {/* Form Component */}
      <ExamForm
        initialData={examData}
        onSubmit={onSubmit}
        isPending={isPending}
        isEditMode={true}
        prefilledModulId={actualModulId}
        isModulReadOnly={true}
        cancelUrl={backUrl}
      />
    </div>
  );
}
