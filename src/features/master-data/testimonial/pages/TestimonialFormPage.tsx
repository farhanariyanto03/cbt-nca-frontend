import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, Star, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  useTestimonial,
  useCreateTestimonial,
  useUpdateTestimonial,
} from "../hooks/useTestimonials";
import {
  testimonialSchema,
  type TestimonialFormValues,
} from "../schemas/testimonial.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { usePageTitle } from "@/hooks/usePageTitle";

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

const inputClass =
  "h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100";

export default function TestimonialFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Testimoni" : "Tambah Testimoni");

  const { data: testimonialResponse, isLoading } = useTestimonial(id);
  const testimonialData = testimonialResponse?.data;

  const { mutate: createTestimonial, isPending: isCreating } = useCreateTestimonial();
  const { mutate: updateTestimonial, isPending: isUpdating } = useUpdateTestimonial();
  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      name: "",
      role_label: "",
      rating: 5,
      content: "",
      status: "active",
    },
  });

  const currentRating = watch("rating");

  useEffect(() => {
    if (testimonialData) {
      reset({
        name: testimonialData.name || "",
        role_label: testimonialData.role_label || "",
        rating: testimonialData.rating ?? 5,
        content: testimonialData.content || "",
        status: testimonialData.status || "active",
      });
    }
  }, [testimonialData, reset]);

  const onSubmit = (formData: TestimonialFormValues) => {
    const payload = {
      name: formData.name,
      role_label: formData.role_label || null,
      rating: formData.rating,
      content: formData.content,
      status: formData.status,
    };

    const onError = (error: unknown, fallback: string) => {
      const apiMessage =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      showErrorAlert("Gagal!", apiMessage || fallback);
      showErrorToast(apiMessage || fallback);
    };

    if (isEditMode && id) {
      updateTestimonial(
        { id, payload },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Testimoni berhasil diperbarui.");
            showSuccessToast("Testimoni berhasil diperbarui");
            navigate("/master-data/testimonials");
          },
          onError: (err) => onError(err, "Gagal memperbarui testimoni."),
        }
      );
    } else {
      createTestimonial(payload, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Testimoni berhasil ditambahkan.");
          showSuccessToast("Testimoni berhasil ditambahkan");
          navigate("/master-data/testimonials");
        },
        onError: (err) => onError(err, "Gagal menambahkan testimoni."),
      });
    }
  };

  if (isEditMode && isLoading) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/testimonials"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Testimoni" : "Tambah Testimoni"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi testimoni siswa atau orang tua"
              : "Isi detail testimoni siswa atau orang tua baru"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
            <FormField label="Nama" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Nabila Putri"
                className={`${inputClass} ${errors.name ? "border-red-500" : ""}`}
              />
            </FormField>

            <FormField label="Label Peran / Keterangan" error={errors.role_label?.message}>
              <Input
                id="role_label"
                {...register("role_label")}
                placeholder="Contoh: Siswa Kelas 9 SMP / Orang Tua Siswa"
                className={inputClass}
              />
            </FormField>

            <FormField label="Rating (1 - 5)" required error={errors.rating?.message}>
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue("rating", star, { shouldValidate: true })}
                    className="cursor-pointer transition-transform hover:scale-110"
                    aria-label={`Beri rating ${star}`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= (currentRating || 0)
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {currentRating || 5} / 5
                </span>
              </div>
            </FormField>

            <FormField label="Status" error={errors.status?.message}>
              <select
                id="status"
                {...register("status")}
                className={`${inputClass} px-3 outline-none`}
              >
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </FormField>

            <div className="md:col-span-2">
              <FormField label="Isi Testimoni" required error={errors.content?.message}>
                <Textarea
                  id="content"
                  {...register("content")}
                  placeholder="Tuliskan pengalaman belajar di Bimbel NCA..."
                  rows={4}
                  className={`w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.content ? "border-red-500" : ""
                  }`}
                />
              </FormField>
            </div>

            <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
              <Link
                to="/master-data/testimonials"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
              >
                Batal
              </Link>
              <Button
                type="submit"
                disabled={isPending}
                className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-blue-600 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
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
