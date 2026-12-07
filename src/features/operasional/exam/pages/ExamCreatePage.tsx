import { useNavigate, Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateExam } from "../hooks/useExams";
import { ExamForm } from "../components/form/ExamForm";
import type { ExamFormValues } from "../schemas/exam.schema";
import {
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ExamCreatePage() {
  usePageTitle("Tambah Ujian Baru");
  const navigate = useNavigate();
  const params = useParams<{ programId?: string; modulId?: string }>();
  const [searchParams] = useSearchParams();
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("exams.create");

  // Pre-fill from route params or search params
  const prefilledModulId = params.modulId || searchParams.get("modul_id") || undefined;
  const programId = params.programId || searchParams.get("program_id") || undefined;

  const { mutate: createExamMutate, isPending } = useCreateExam();

  // back to modul exams
  const backUrl = `/operasional/exam/program/${programId}/modul/${prefilledModulId}`;

  const onSubmit = (formData: ExamFormValues) => {
    createExamMutate(formData, {
      onSuccess: () => {
        showSuccessToast("Ujian berhasil ditambahkan");
        navigate(backUrl);
      },
      onError: (error: unknown) => {
        const apiMessage =
          error && typeof error === "object" && "response" in error
            ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan ujian baru.");
        showErrorToast(apiMessage || "Gagal menambahkan ujian");
      },
    });
  };

  if (!canCreate) {
    return <NoPermission description="Anda tidak memiliki izin untuk membuat ujian baru." />;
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
            Tambah Ujian Baru
          </h1>
          <p className="text-[13px] text-slate-400">
            Tentukan modul pembelajaran, judul, jadwal waktu, serta fitur keamanan ujian
          </p>
        </div>
      </div>

      {/* Form Component */}
      <ExamForm
        onSubmit={onSubmit}
        isPending={isPending}
        isEditMode={false}
        prefilledModulId={prefilledModulId}
        isModulReadOnly={Boolean(prefilledModulId)}
        cancelUrl={backUrl}
      />
    </div>
  );
}

