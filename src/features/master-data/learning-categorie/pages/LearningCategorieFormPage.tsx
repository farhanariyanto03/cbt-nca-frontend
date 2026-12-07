import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  useLearningCategorie,
  useCreateLearningCategorie,
  useUpdateLearningCategorie,
} from "../hooks/useLearningCategories";
import {
  createLearningCategorieSchema,
  type LearningCategorieFormValues,
} from "../schemas/learning-categorie.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { usePageTitle } from "@/hooks/usePageTitle";

// FormField wrapper
function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </Label>
      {children}
      {error && (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
          <X className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function LearningCategorieFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Kategori" : "Tambah Kategori");

  const { data: categoryResponse, isLoading } = useLearningCategorie(id);
  const categoryData = categoryResponse?.data;

  const { mutate: createCategory, isPending: isCreating } = useCreateLearningCategorie();
  const { mutate: updateCategory, isPending: isUpdating } = useUpdateLearningCategorie();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LearningCategorieFormValues>({
    resolver: zodResolver(createLearningCategorieSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (categoryData) {
      reset({
        name: categoryData.name || "",
        description: categoryData.description || "",
      });
    }
  }, [categoryData, reset]);

  const onSubmit = (formData: LearningCategorieFormValues) => {
    if (isEditMode && id) {
      updateCategory(
        { id, payload: formData },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Jenis program berhasil diperbarui.");
            showSuccessToast("Jenis program berhasil diperbarui");
            navigate("/master-data/learning-categories");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui jenis program.");
            showErrorToast(apiMessage || "Gagal memperbarui jenis program");
          },
        }
      );
    } else {
      createCategory(formData, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Jenis program berhasil ditambahkan.");
          showSuccessToast("Jenis program berhasil ditambahkan");
          navigate("/master-data/learning-categories");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan jenis program.");
          showErrorToast(apiMessage || "Gagal menambahkan jenis program");
        },
      });
    }
  };

  if (isEditMode && isLoading) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/learning-categories"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Jenis Program" : "Tambah Jenis Program"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi nama dan deskripsi jenis program pembelajaran"
              : "Isi nama dan deskripsi jenis program pembelajaran baru"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {/*  SECTION: Informasi Program  */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5">
            {/* Nama Program */}
            <FormField label="Nama Jenis Program" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Program Intensif IPA, Pelatihan Pedagogik..."
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
              />
            </FormField>

            {/* Deskripsi */}
            <FormField label="Deskripsi" error={errors.description?.message}>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Deskripsi singkat mengenai jenis program..."
                rows={4}
                className="w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>

            {/* Buttons */}
            <div className="flex justify-end items-center gap-3 mt-2">
              <Link
                to="/master-data/learning-categories"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
              >
                Batal
              </Link>
              <Button
                type="submit"
                disabled={isPending}
                className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Simpan
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
