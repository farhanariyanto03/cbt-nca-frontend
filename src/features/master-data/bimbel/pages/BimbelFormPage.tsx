import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Loader2,
  Save,
  X,
  Building2,
  Users,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  useBimbel,
  useCreateBimbel,
  useUpdateBimbel,
} from "../hooks/useBimbels";
import { bimbelSchema, type BimbelFormValues } from "../schemas/bimbel.schema";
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

export default function BimbelFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Bimbel" : "Tambah Bimbel Baru");

  const { data: bimbelResponse, isLoading } = useBimbel(id);
  const bimbelData = bimbelResponse?.data;

  const { mutate: createBimbel, isPending: isCreating } = useCreateBimbel();
  const { mutate: updateBimbel, isPending: isUpdating } = useUpdateBimbel();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<BimbelFormValues>({
    resolver: zodResolver(bimbelSchema),
    defaultValues: {
      name: "",
      slug: "",
      email: "",
      phone: "",
      address: "",
      status: "active",
      subscription_price: 0,
      subscription_expires_at: "",
      max_students: 100,
      max_teachers: 10,
      owner_name: "",
      owner_email: "",
      owner_password: "",
      owner_phone: "",
    },
  });

  useEffect(() => {
    if (bimbelData) {
      reset({
        name: bimbelData.name || "",
        slug: bimbelData.slug || "",
        email: bimbelData.email || "",
        phone: bimbelData.phone || "",
        address: bimbelData.address || "",
        status: bimbelData.status || "active",
        subscription_price: bimbelData.subscription_price || 0,
        subscription_expires_at: bimbelData.subscription_expires_at || "",
        max_students: bimbelData.max_students || 100,
        max_teachers: bimbelData.max_teachers || 10,
        owner_name: "",
        owner_email: "",
        owner_password: "",
        owner_phone: "",
      });
    }
  }, [bimbelData, reset]);

  const onSubmit = (formData: BimbelFormValues) => {
    if (isEditMode && id) {
      const payload = {
        name: formData.name,
        slug: formData.slug || undefined,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        status: formData.status,
        subscription_price: formData.subscription_price,
        subscription_expires_at: formData.subscription_expires_at || undefined,
        max_students: formData.max_students,
        max_teachers: formData.max_teachers,
      };

      updateBimbel(
        { id, payload },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Data bimbel berhasil diperbarui.");
            showSuccessToast("Data bimbel berhasil diperbarui");
            navigate("/master-data/bimbel");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui bimbel.");
            showErrorToast(apiMessage || "Gagal memperbarui bimbel");
          },
        }
      );
    } else {
      const payload = {
        name: formData.name,
        slug: formData.slug || undefined,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        status: formData.status,
        subscription_price: formData.subscription_price,
        subscription_expires_at: formData.subscription_expires_at || undefined,
        max_students: formData.max_students,
        max_teachers: formData.max_teachers,
        owner_name: formData.owner_name || undefined,
        owner_email: formData.owner_email || undefined,
        owner_password: formData.owner_password || undefined,
        owner_phone: formData.owner_phone || undefined,
      };

      createBimbel(payload, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Bimbel baru berhasil ditambahkan.");
          showSuccessToast("Bimbel berhasil ditambahkan");
          navigate("/master-data/bimbel");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan bimbel.");
          showErrorToast(apiMessage || "Gagal menambahkan bimbel");
        },
      });
    }
  };

  if (isEditMode && isLoading) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/bimbel"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Bimbel" : "Tambah Bimbel Baru"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui profil lembaga bimbel, kontak, kuota, dan langganan"
              : "Daftarkan tenant bimbingan belajar baru beserta kuota pengguna"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
        {/* SECTION 1: Informasi Utama Bimbel */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Building2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Profil Lembaga Bimbel
            </h3>
          </div>

          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
            {/* Nama Bimbel */}
            <FormField label="Nama Bimbel" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Bimbel Primagama Cabang Bandung"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.name ? "border-red-500 focus-visible:border-red-500" : ""
                }`}
              />
            </FormField>

            {/* Slug */}
            <FormField label="Slug URL (Opsional)" error={errors.slug?.message}>
              <Input
                id="slug"
                {...register("slug")}
                placeholder="primagama-bandung (dibuat otomatis jika kosong)"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 font-mono"
              />
            </FormField>

            {/* Email Kontak */}
            <FormField label="Email Kontak" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="info@primagama-bandung.com"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 ${
                  errors.email ? "border-red-500 focus-visible:border-red-500" : ""
                }`}
              />
            </FormField>

            {/* Nomor Telepon */}
            <FormField label="Nomor Telepon" error={errors.phone?.message}>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="081234567890"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400"
              />
            </FormField>

            {/* Status */}
            <FormField label="Status Bimbel" required error={errors.status?.message}>
              <div className="flex flex-wrap gap-2">
                {([
                  { value: "active", label: "Aktif", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
                  { value: "suspended", label: "Suspended", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
                  { value: "inactive", label: "Nonaktif", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
                ] as const).map((s) => {
                  const isActive = watch("status") === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setValue("status", s.value, { shouldValidate: true })}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "border-2 text-slate-800 dark:text-slate-100"
                          : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                      }`}
                      style={isActive ? { borderColor: s.color, background: s.bg, color: s.color } : {}}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: isActive ? s.color : "#cbd5e1" }}
                      />
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </FormField>

            {/* Alamat */}
            <div className="sm:col-span-2">
              <FormField label="Alamat Kantor / Gedung" error={errors.address?.message}>
                <Textarea
                  id="address"
                  {...register("address")}
                  placeholder="Alamat lengkap operasional bimbel..."
                  rows={2}
                  className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400"
                />
              </FormField>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 2: Kuota & Masa Langganan */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Users className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Kapasitas Kuota & Langganan SaaS
            </h3>
          </div>

          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-3">
            {/* Kuota Siswa */}
            <FormField label="Maksimal Siswa" required error={errors.max_students?.message}>
              <Input
                id="max_students"
                type="number"
                min={1}
                {...register("max_students", { valueAsNumber: true })}
                placeholder="Contoh: 100"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] focus-visible:border-blue-400 font-mono"
              />
              <span className="text-[11px] text-slate-400">Batas akun siswa aktif pada bimbel ini.</span>
            </FormField>

            {/* Kuota Tentor */}
            <FormField label="Maksimal Tentor" required error={errors.max_teachers?.message}>
              <Input
                id="max_teachers"
                type="number"
                min={1}
                {...register("max_teachers", { valueAsNumber: true })}
                placeholder="Contoh: 10"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] focus-visible:border-blue-400 font-mono"
              />
              <span className="text-[11px] text-slate-400">Batas akun tentor aktif pada bimbel ini.</span>
            </FormField>

            {/* Masa Berlaku Langganan */}
            <FormField
              label="Harga Berlangganan (IDR)"
              error={errors.subscription_price?.message}
            >
              <Input
                id="subscription_price"
                type="number"
                min={0}
                placeholder="Contoh: 500000"
                {...register("subscription_price", { valueAsNumber: true })}
              />
              <span className="text-[11px] text-slate-400">
                Tarif biaya langganan tenant bimbel per periode / bulan.
              </span>
            </FormField>

            <FormField
              label="Masa Berlaku Langganan"
              error={errors.subscription_expires_at?.message}
            >
              <DatePickerInput
                id="subscription_expires_at"
                value={watch("subscription_expires_at")}
                onChange={(val) => setValue("subscription_expires_at", val, { shouldValidate: true })}
                placeholder="Kosongkan jika unlimited"
              />
              <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <Calendar className="h-3 w-3 text-slate-400" />
                Kosongkan untuk akses tanpa batas waktu.
              </span>
            </FormField>
          </CardContent>
        </Card>

        {/* SECTION 3: Akun Owner Awal (Create Mode Only) */}
        {!isEditMode && (
          <Card className="gap-0 rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/20 dark:bg-blue-950/10 py-0 shadow-xs ring-0">
            <div className="border-b border-blue-100 dark:border-blue-900/40 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Akun Pengelola / Owner (Opsional)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Anda dapat langsung membuatkan akun Owner untuk mengelola bimbel ini, atau menambahkannya nanti di menu Profil.
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
              <FormField label="Nama Owner" error={errors.owner_name?.message}>
                <Input
                  id="owner_name"
                  {...register("owner_name")}
                  placeholder="Contoh: Dr. H. Hendra Wijaya"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400"
                />
              </FormField>

              <FormField label="Email Login Owner" error={errors.owner_email?.message}>
                <Input
                  id="owner_email"
                  type="email"
                  {...register("owner_email")}
                  placeholder="owner@primagama-bandung.com"
                  className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 ${
                    errors.owner_email ? "border-red-500 focus-visible:border-red-500" : ""
                  }`}
                />
              </FormField>

              <FormField label="Password Login" error={errors.owner_password?.message}>
                <Input
                  id="owner_password"
                  type="password"
                  {...register("owner_password")}
                  placeholder="Minimal 6 karakter"
                  className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 ${
                    errors.owner_password ? "border-red-500 focus-visible:border-red-500" : ""
                  }`}
                />
              </FormField>

              <FormField label="No. Telepon Owner" error={errors.owner_phone?.message}>
                <Input
                  id="owner_phone"
                  {...register("owner_phone")}
                  placeholder="081298765432"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400"
                />
              </FormField>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end items-center gap-3">
          <Link
            to="/master-data/bimbel"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-5 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
          >
            Batal
          </Link>
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-6 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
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
      </form>
    </div>
  );
}
