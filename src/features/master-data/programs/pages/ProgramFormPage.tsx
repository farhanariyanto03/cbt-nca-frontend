import { useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import {
  useProgram,
  useCreateProgram,
  useUpdateProgram,
} from "../hooks/usePrograms";
import {
  useLearningCategories,
} from "@/features/master-data/learning-categorie/hooks/useLearningCategories";
import {
  createProgramSchema,
  type ProgramFormValues,
} from "../schemas/program.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import { formatRupiahInput, parseRupiah } from "@/lib/format-price";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { usePageTitle } from "@/hooks/usePageTitle";

// FormField wrapper component matching LearningCategorieFormPage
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

export default function ProgramFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Program" : "Tambah Program");

  const { data: programResponse, isLoading: isLoadingProgram } = useProgram(id);
  const programData = programResponse?.data;

  // Fetch learning categories for select option dropdown
  const { data: categoriesResponse, isLoading: isLoadingCategories } = useLearningCategories({ all: true });
  const categoriesList = categoriesResponse?.data || [];

  const { mutate: createProgramMutate, isPending: isCreating } = useCreateProgram();
  const { mutate: updateProgramMutate, isPending: isUpdating } = useUpdateProgram();

  const isPending = isCreating || isUpdating;

  type ComboboxOption = {
    value: string;
    label: string;
  };

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProgramFormValues>({
    resolver: zodResolver(createProgramSchema),
    defaultValues: {
      learning_category_id: "",
      name: "",
      thumbnail: "",
      description: "",
      price: 0,
      daily_price: null,
      weekly_price: null,
      status: "active",
    },
  });

  const categoryItems: ComboboxOption[] = useMemo(() => {
    return categoriesList.map((cat) => ({
      value: cat.id,
      label: cat.name,
    }));
  }, [categoriesList]);

  const selectedCategoryId = watch("learning_category_id");

  const selectedCategoryItem = useMemo(() => {
    if (!selectedCategoryId) return null;
    return categoryItems.find((i) => String(i.value) === String(selectedCategoryId)) || null;
  }, [selectedCategoryId, categoryItems]);

  useEffect(() => {
    if (programData) {
      reset({
        learning_category_id: programData.learning_category_id || "",
        name: programData.name || "",
        thumbnail: programData.thumbnail || "",
        description: programData.description || "",
        price: programData.price || 0,
        daily_price: programData.daily_price ?? null,
        weekly_price: programData.weekly_price ?? null,
        status: programData.status || "active",
      });
    }
  }, [programData, reset]);

  const onSubmit = (formData: ProgramFormValues) => {
    if (isEditMode && id) {
      updateProgramMutate(
        { id, payload: formData },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Program berhasil diperbarui.");
            showSuccessToast("Program berhasil diperbarui");
            navigate("/master-data/program");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui program.");
            showErrorToast(apiMessage || "Gagal memperbarui program");
          },
        }
      );
    } else {
      createProgramMutate(formData, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Program berhasil ditambahkan.");
          showSuccessToast("Program berhasil ditambahkan");
          navigate("/master-data/program");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan program.");
          showErrorToast(apiMessage || "Gagal menambahkan program");
        },
      });
    }
  };

  if ((isEditMode && isLoadingProgram) || isLoadingCategories) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/program"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Program" : "Tambah Program"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi program pembelajaran, kategori, harga, dan deskripsi"
              : "Isi informasi program pembelajaran baru"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {/* SECTION: Informasi Program */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
            {/* Kategori Program */}
            <FormField label="Kategori Program" required error={errors.learning_category_id?.message}>
              <Combobox<ComboboxOption>
                items={categoryItems}
                value={selectedCategoryItem}
                onValueChange={(item) => {
                  setValue("learning_category_id", item ? String(item.value) : "", { shouldValidate: true });
                }}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
              >
                <ComboboxInput placeholder="Cari & pilih kategori program..." showClear />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxEmpty>Kategori program tidak ditemukan</ComboboxEmpty>
                    {categoryItems.map((item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </FormField>

            {/* Nama Program */}
            <FormField label="Nama Program" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Matematika SMA Kelas 12, Fullstack Web Dev..."
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
              />
            </FormField>

            {/* Harga Bulanan */}
            <FormField label="Harga Bulanan (Rp)" required error={errors.price?.message}>
              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <Input
                    id="price"
                    type="text"
                    value={field.value !== undefined && field.value !== null && field.value !== 0 ? formatRupiahInput(field.value) : field.value === 0 ? "0" : ""}
                    onChange={(e) => {
                      const num = parseRupiah(e.target.value);
                      field.onChange(num);
                    }}
                    placeholder="Contoh: 150.000"
                    className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                      errors.price ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                    }`}
                  />
                )}
              />
            </FormField>

            {/* Harga Harian */}
            <FormField label="Harga Harian (Rp) (Opsional)" error={errors.daily_price?.message}>
              <Controller
                name="daily_price"
                control={control}
                render={({ field }) => (
                  <Input
                    id="daily_price"
                    type="text"
                    value={field.value !== undefined && field.value !== null ? formatRupiahInput(field.value) : ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      field.onChange(raw === "" ? null : parseRupiah(raw));
                    }}
                    placeholder="Kosongkan jika tidak tersedia"
                    className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
                  />
                )}
              />
            </FormField>

            {/* Harga Mingguan */}
            <FormField label="Harga Mingguan (Rp) (Opsional)" error={errors.weekly_price?.message}>
              <Controller
                name="weekly_price"
                control={control}
                render={({ field }) => (
                  <Input
                    id="weekly_price"
                    type="text"
                    value={field.value !== undefined && field.value !== null ? formatRupiahInput(field.value) : ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      field.onChange(raw === "" ? null : parseRupiah(raw));
                    }}
                    placeholder="Kosongkan jika tidak tersedia"
                    className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
                  />
                )}
              />
            </FormField>

            {/* Thumbnail URL */}
            <FormField label="URL Thumbnail (OPTIONAL)" error={errors.thumbnail?.message}>
              <Input
                id="thumbnail"
                {...register("thumbnail")}
                placeholder="https://example.com/image.jpg"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>

            {/* Deskripsi */}
            <div className="md:col-span-2">
              <FormField label="Deskripsi" error={errors.description?.message}>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Deskripsi singkat mengenai program pembelajaran..."
                  rows={4}
                  className="w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
                />
              </FormField>
            </div>

            {/* Buttons */}
            <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
              <Link
                to="/master-data/program"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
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
