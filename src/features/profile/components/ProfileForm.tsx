import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Phone,
  MapPin,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  Save,
  Loader2,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  myProfileSchema,
  type MyProfileFormValues,
} from "../schemas/profile.schema";
import { useUpdateMyProfile } from "../hooks/useMyProfile";
import type { Profile } from "../types/profile.types";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { showErrorToast } from "@/components/ui/sweet-alert";

interface ProfileFormProps {
  profile: Profile | null | undefined;
  fallbackName?: string;
  fallbackPhone?: string;
  user?: AuthUser | null;
}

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
      <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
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

export function ProfileForm({
  profile,
  fallbackName = "",
  fallbackPhone = "",
  user,
}: ProfileFormProps) {
  const { mutate: updateProfile, isPending } = useUpdateMyProfile();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<MyProfileFormValues>({
    resolver: zodResolver(myProfileSchema),
    defaultValues: {
      name: profile?.name || fallbackName || user?.name || "",
      phone: profile?.phone || fallbackPhone || "",
      gender: (profile?.gender as "male" | "female") || "male",
      birthdate: profile?.birthdate || "",
      address: profile?.address || "",
      education: profile?.education || "",
      password: "",
    },
  });

  // Sinkronisasi nilai form saat data profile atau sesi user termuat/berubah
  useEffect(() => {
    reset({
      name: profile?.name || fallbackName || user?.name || "",
      phone: profile?.phone || fallbackPhone || "",
      gender: (profile?.gender as "male" | "female") || "male",
      birthdate: profile?.birthdate || "",
      address: profile?.address || "",
      education: profile?.education || "",
      password: "",
    });
  }, [
    profile?.id,
    profile?.name,
    profile?.phone,
    profile?.gender,
    profile?.birthdate,
    profile?.address,
    profile?.education,
    user?.id,
    user?.name,
    fallbackName,
    fallbackPhone,
    reset,
  ]);

  const selectedGender = watch("gender");
  const birthdateValue = watch("birthdate");
  const passwordValue = watch("password") || "";
  const isPasswordTooShort = passwordValue.length > 0 && passwordValue.length < 8;
  const isPasswordValid = passwordValue.length >= 8;

  const onSubmit = (values: MyProfileFormValues) => {
    const profileId = profile?.id || user?.profile_id;
    if (!profileId) {
      showErrorToast("ID Profil tidak ditemukan untuk akun ini.");
      return;
    }

    const resolvedRoleId =
      profile?.role_id ||
      profile?.role?.id ||
      user?.role_id ||
      (typeof user?.role === "object" && user?.role !== null ? user.role.id : undefined);

    const resolvedUserType =
      profile?.user_type ||
      profile?.role?.name ||
      (typeof user?.role === "string" ? user.role : user?.role?.name);

    updateProfile(
      {
        profileId,
        payload: {
          ...(resolvedRoleId ? { role_id: resolvedRoleId } : {}),
          ...(resolvedUserType ? { user_type: resolvedUserType.toLowerCase() } : {}),
          name: values.name.trim(),
          phone: values.phone.trim(),
          gender: values.gender,
          birthdate: values.birthdate,
          address: values.address.trim(),
          education: values.education?.trim() || null,
          ...(values.password ? { password: values.password } : {}),
        },
      },
      {
        onSuccess: () => {
          reset({ ...values, password: "" });
          setShowPassword(false);
        },
      }
    );
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900 sm:p-8">
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Informasi Pribadi & Biodata
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Perbarui data diri dan kontak aktif Anda di bawah ini.
          </p>
        </div>

        {isDirty && (
          <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
            Ada perubahan belum disimpan
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Nama Lengkap */}
          <div className="sm:col-span-2">
            <FormField label="Nama Lengkap" required error={errors.name?.message}>
              <div className="relative">
                <Input
                  {...register("name")}
                  placeholder="Masukkan nama lengkap Anda"
                  className={`h-10 pl-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </FormField>
          </div>

          {/* Nomor Telepon / WA */}
          <div>
            <FormField label="Nomor Telepon / WhatsApp" required error={errors.phone?.message}>
              <div className="relative">
                <Input
                  {...register("phone")}
                  placeholder="08xxxxxxxxxx"
                  className={`h-10 pl-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.phone ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </FormField>
          </div>

          {/* Jenis Kelamin */}
          <div>
            <FormField label="Jenis Kelamin" required error={errors.gender?.message}>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setValue("gender", "male", { shouldDirty: true })}
                  className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-[13px] font-semibold transition cursor-pointer ${
                    selectedGender === "male"
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300 ring-2 ring-blue-500/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>Laki-laki</span>
                </button>
                <button
                  type="button"
                  onClick={() => setValue("gender", "female", { shouldDirty: true })}
                  className={`flex h-10 items-center justify-center gap-2 rounded-xl border text-[13px] font-semibold transition cursor-pointer ${
                    selectedGender === "female"
                      ? "border-pink-600 bg-pink-50 text-pink-700 dark:border-pink-500 dark:bg-pink-950/40 dark:text-pink-300 ring-2 ring-pink-500/20"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>Perempuan</span>
                </button>
              </div>
            </FormField>
          </div>

          {/* Tanggal Lahir */}
          <div>
            <FormField label="Tanggal Lahir" required error={errors.birthdate?.message}>
              <DatePickerInput
                value={birthdateValue}
                onChange={(val) =>
                  setValue("birthdate", val, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                placeholder="Pilih tanggal lahir"
                error={Boolean(errors.birthdate)}
              />
            </FormField>
          </div>

          {/* Pendidikan Terakhir / Asal Sekolah */}
          <div>
            <FormField label="Pendidikan / Asal Sekolah" error={errors.education?.message}>
              <div className="relative">
                <Input
                  {...register("education")}
                  placeholder="Contoh: SMA Negeri 1 Jakarta"
                  className={`h-10 pl-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.education ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
                <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </FormField>
          </div>

          {/* Alamat Lengkap */}
          <div className="sm:col-span-2">
            <FormField label="Alamat Domisili" required error={errors.address?.message}>
              <div className="relative">
                <Textarea
                  {...register("address")}
                  rows={3}
                  placeholder="Masukkan alamat domisili lengkap Anda"
                  className={`pl-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 resize-none ${
                    errors.address ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
                <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              </div>
            </FormField>
          </div>

          {/* Ubah Password (Opsional) */}
          <div className="sm:col-span-2">
            <FormField label="Kata Sandi (Password)" error={errors.password?.message}>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  autoComplete="new-password"
                  placeholder="Kosongkan jika tidak ingin mengubah password"
                  className={`h-10 pl-10 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.password || isPasswordTooShort
                      ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100"
                      : isPasswordValid
                      ? "border-emerald-500 focus-visible:border-emerald-500 focus-visible:ring-emerald-100"
                      : ""
                  }`}
                />
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {!errors.password && isPasswordTooShort && (
                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-red-500 mt-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  Password minimal 8 karakter ({passwordValue.length}/8)
                </p>
              )}
              {!errors.password && isPasswordValid && (
                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Password minimal 8 karakter terpenuhi
                </p>
              )}
              {!passwordValue && (
                <p className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-1">
                  Minimal 8 karakter. Kosongkan jika tidak ingin mengubah kata sandi akun Anda.
                </p>
              )}
            </FormField>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end border-t border-slate-100 pt-5 dark:border-slate-800">
          <Button
            type="submit"
            disabled={isPending || !isDirty}
            className="w-full sm:w-auto rounded-xl bg-blue-600 px-3 py-5 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 cursor-pointer shadow-md shadow-blue-500/20"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Simpan Perubahan
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
