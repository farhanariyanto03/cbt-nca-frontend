import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  useModul,
  useCreateModul,
  useUpdateModul,
} from "../hooks/useModuls";
import { ModulForm } from "../components/form/ModulForm";
import type { ModulFormValues } from "../schemas/modul.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ModulFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Modul" : "Tambah Modul");

  const { data: modulResponse, isLoading: isLoadingModul } = useModul(id);
  const modulData = modulResponse?.data;

  const { mutate: createModulMutate, isPending: isCreating } = useCreateModul();
  const { mutate: updateModulMutate, isPending: isUpdating } = useUpdateModul();

  const isPending = isCreating || isUpdating;

  const onSubmit = (formData: ModulFormValues) => {
    if (isEditMode && id) {
      updateModulMutate(
        { id, payload: formData },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Modul berhasil diperbarui.");
            showSuccessToast("Modul berhasil diperbarui");
            navigate("/master-data/modul");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui modul.");
            showErrorToast(apiMessage || "Gagal memperbarui modul");
          },
        }
      );
    } else {
      createModulMutate(formData, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Modul berhasil ditambahkan.");
          showSuccessToast("Modul berhasil ditambahkan");
          navigate("/master-data/modul");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan modul.");
          showErrorToast(apiMessage || "Gagal menambahkan modul");
        },
      });
    }
  };

  if (isEditMode && isLoadingModul) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/modul"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Modul" : "Tambah Modul"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi modul pembelajaran, program, dan tentor pengajar"
              : "Isi informasi modul pembelajaran baru"}
          </p>
        </div>
      </div>

      <ModulForm
        initialData={modulData}
        onSubmit={onSubmit}
        isPending={isPending}
        isEditMode={isEditMode}
      />
    </div>
  );
}

