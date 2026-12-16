import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, Upload, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  useAchievement,
  useCreateAchievement,
  useUpdateAchievement,
} from "../hooks/useAchievements";
import {
  achievementSchema,
  type AchievementFormValues,
} from "../schemas/achievement.schema";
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

export default function AchievementFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Prestasi" : "Tambah Prestasi");

  const { data: achievementResponse, isLoading } = useAchievement(id);
  const achievementData = achievementResponse?.data;

  const { mutate: createAchievement, isPending: isCreating } = useCreateAchievement();
  const { mutate: updateAchievement, isPending: isUpdating } = useUpdateAchievement();
  const isPending = isCreating || isUpdating;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AchievementFormValues>({
    resolver: zodResolver(achievementSchema),
    defaultValues: {
      name: "",
      title: "",
      description: "",
      location: "",
      achievement_date: "",
      status: "active",
    },
  });

  useEffect(() => {
    if (achievementData) {
      reset({
        name: achievementData.name || "",
        title: achievementData.title || "",
        description: achievementData.description || "",
        location: achievementData.location || "",
        achievement_date: achievementData.achievement_date || "",
        status: achievementData.status || "active",
      });
      setImagePreview(achievementData.image_url || null);
      setImageFile(null);
    }
  }, [achievementData, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showErrorToast("Ukuran gambar maksimal 2MB");
      e.target.value = "";
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const onSubmit = (formData: AchievementFormValues) => {
    const payload = {
      name: formData.name,
      title: formData.title,
      description: formData.description || null,
      location: formData.location || null,
      achievement_date: formData.achievement_date || null,
      status: formData.status,
      ...(imageFile ? { image: imageFile } : {}),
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
      updateAchievement(
        { id, payload },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Prestasi berhasil diperbarui.");
            showSuccessToast("Prestasi berhasil diperbarui");
            navigate("/master-data/achievements");
          },
          onError: (err) => onError(err, "Gagal memperbarui prestasi."),
        }
      );
    } else {
      createAchievement(payload, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Prestasi berhasil ditambahkan.");
          showSuccessToast("Prestasi berhasil ditambahkan");
          navigate("/master-data/achievements");
        },
        onError: (err) => onError(err, "Gagal menambahkan prestasi."),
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
          to="/master-data/achievements"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Prestasi" : "Tambah Prestasi"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi prestasi siswa atau lembaga"
              : "Isi detail prestasi siswa atau lembaga baru"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
            <FormField label="Nama Peraih Prestasi" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Ahmad Fauzan"
                className={`${inputClass} ${errors.name ? "border-red-500" : ""}`}
              />
            </FormField>

            <FormField label="Judul Prestasi" required error={errors.title?.message}>
              <Input
                id="title"
                {...register("title")}
                placeholder="Contoh: Juara 1 Olimpiade Matematika Nasional"
                className={`${inputClass} ${errors.title ? "border-red-500" : ""}`}
              />
            </FormField>

            <FormField label="Lokasi / Penyelenggara" error={errors.location?.message}>
              <Input
                id="location"
                {...register("location")}
                placeholder="Contoh: Jakarta / Kemendikbud"
                className={inputClass}
              />
            </FormField>

            <FormField label="Tanggal Prestasi" error={errors.achievement_date?.message}>
              <Input
                id="achievement_date"
                type="date"
                {...register("achievement_date")}
                className={inputClass}
              />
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

            <FormField label="Foto Dokumentasi (Maks. 2MB)">
              <div className="flex items-center gap-3">
                <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition">
                  <Upload className="h-4 w-4" />
                  <span>{imageFile ? imageFile.name : "Pilih Gambar"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-10 w-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
              </div>
            </FormField>

            <div className="md:col-span-2">
              <FormField label="Deskripsi" error={errors.description?.message}>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Deskripsi singkat mengenai prestasi..."
                  rows={4}
                  className="w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
                />
              </FormField>
            </div>

            <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
              <Link
                to="/master-data/achievements"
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
