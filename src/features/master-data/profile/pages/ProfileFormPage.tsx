import { useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, X, UserCheck, Mail, Lock, BookOpen, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import { useProfile, useProfiles, useCreateProfile, useUpdateProfile } from "../hooks/useProfiles";
import { useRoles } from "@/features/master-data/role/hooks/useRoles";
import { profileSchema, type ProfileFormValues } from "../schemas/profile.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import { useComboboxAnchor } from "@/components/ui/use-combobox-anchor";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";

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

export default function ProfileFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Profil" : "Tambah Profil");

  const authUser = useAuthStore((state) => state.user);
  const authRole = useAuthStore((state) => state.role);

  const roleName = (
    typeof authUser?.role === "string"
      ? authUser.role
      : authUser?.role?.name || authUser?.profile?.user_type || authRole || ""
  ).toLowerCase();

  const isOwner = roleName === "owner" || authUser?.profile?.user_type === "owner";

  const { data: profileResponse, isLoading } = useProfile(id);
  const profileData = profileResponse?.data;

  const { mutate: createProfile, isPending: isCreating } = useCreateProfile();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();

  const isPending = isCreating || isUpdating;

  const { data: rolesData } = useRoles({ all: true });

  const ALL_ROLES = useMemo(() => {
    const ROLE_LABELS: Record<string, string> = {
      student: "Student",
      parent: "Orang Tua / Wali",
      tentor: "Tentor",
      owner: "Owner",
    };

    const dynamicRoles = rolesData?.data ?? [];
    return dynamicRoles.map((r) => ({
      id: r.id,
      value: r.name.toLowerCase(),
      label:
        ROLE_LABELS[r.name.toLowerCase()] ??
        r.name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    }));
  }, [rolesData]);

  const roleOptions = useMemo(() => {
    if (isOwner) {
      return ALL_ROLES;
    }
    return ALL_ROLES.filter((r) => r.value !== "owner");
  }, [isOwner, ALL_ROLES]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      role_id: "",
      user_type: "student",
      name: "",
      phone: "",
      gender: "male",
      birthdate: "",
      address: "",
      education: "",
      status: "active",
      hourly_rate: undefined,
      bank_name: "",
      bank_account_number: "",
      bank_account_holder: "",
      program_ids: [],
      student_ids: [],
      email: "",
      password: "",
    },
  });

  const selectedRoleId = watch("role_id");
  const userType = (
    ALL_ROLES.find((r) => r.id === selectedRoleId)?.value ||
    watch("user_type") ||
    "student"
  ).toLowerCase();
  const selectedProgramIds = watch("program_ids") ?? [];
  const selectedStudentIds = watch("student_ids") ?? [];

  // Fetch all programs for the combobox
  const { data: programsData, isLoading: loadingPrograms } = usePrograms({ all: true });
  const programs = programsData?.data ?? [];
  const programItems = programs.map((p) => p.id);
  const getProgramName = (id: string) => programs.find((p) => p.id === id)?.name ?? id;

  const programAnchor = useComboboxAnchor();

  // Fetch all students for the parent combobox
  const { data: studentsData, isLoading: loadingStudents } = useProfiles({
    all: true,
    user_type: "student",
  });
  const studentsList = studentsData?.data ?? [];
  const studentItems = studentsList.map((s) => s.id);
  const getStudentLabel = (id: string) => {
    const found = studentsList.find((s) => s.id === id);
    if (found) return found.phone ? `${found.name} (${found.phone})` : found.name;
    const fromProfile = profileData?.students?.find((s) => s.id === id);
    return fromProfile?.name ?? id;
  };

  const studentAnchor = useComboboxAnchor();

  useEffect(() => {
    if (!isEditMode && !selectedRoleId && roleOptions.length > 0) {
      const defaultRole = roleOptions.find((r) => r.value === "student") ?? roleOptions[0];
      if (defaultRole) {
        setValue("role_id", defaultRole.id);
        setValue("user_type", defaultRole.value);
      }
    }
  }, [isEditMode, selectedRoleId, roleOptions, setValue]);

  useEffect(() => {
    if (profileData) {
      const resolvedRoleName = (
        profileData.role?.name ||
        profileData.user_type ||
        "student"
      ).toLowerCase();
      const matchedRoleId =
        profileData.role_id ||
        profileData.role?.id ||
        ALL_ROLES.find((r) => r.value === resolvedRoleName)?.id ||
        "";
      reset({
        role_id: matchedRoleId,
        user_type: resolvedRoleName,
        name: profileData.name || "",
        phone: profileData.phone || "",
        gender: (profileData.gender as "male" | "female") || "male",
        birthdate: profileData.birthdate || "",
        address: profileData.address || "",
        education: profileData.education || "",
        status: (profileData.status as "active" | "inactive") || "active",
        hourly_rate: profileData.hourly_rate ? Number(profileData.hourly_rate) : undefined,
        bank_name: profileData.bank_name || "",
        bank_account_number: profileData.bank_account_number || "",
        bank_account_holder: profileData.bank_account_holder || "",
        program_ids: profileData.programs?.map((p) => p.id) ?? [],
        student_ids: profileData.students?.map((s) => s.id) ?? [],
        email: profileData.user?.email || "",
        password: "",
      });
    }
  }, [profileData, ALL_ROLES, reset]);

  const onSubmit = (formData: ProfileFormValues) => {
    const resolvedType = (
      ALL_ROLES.find((r) => r.id === formData.role_id)?.value ||
      formData.user_type ||
      ""
    ).toLowerCase();

    const payload = {
      ...formData,
      role_id: formData.role_id,
      program_ids: resolvedType === "student" ? (formData.program_ids ?? []) : [],
      student_ids: resolvedType === "parent" ? (formData.student_ids ?? []) : [],
      hourly_rate: resolvedType === "tentor" && formData.hourly_rate ? Number(formData.hourly_rate) : 0,
      bank_name: resolvedType === "tentor" ? formData.bank_name || null : null,
      bank_account_number: resolvedType === "tentor" ? formData.bank_account_number || null : null,
      bank_account_holder: resolvedType === "tentor" ? formData.bank_account_holder || null : null,
    };
    delete (payload as Partial<ProfileFormValues>).user_type;

    if (!payload.password) {
      delete payload.password;
    }

    if (isEditMode && id) {
      updateProfile(
        { id, payload },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Profile berhasil diperbarui.");
            showSuccessToast("Profile berhasil diperbarui");
            navigate("/master-data/profiles");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui profile.");
            showErrorToast(apiMessage || "Gagal memperbarui profile");
          },
        }
      );
    } else {
      createProfile(payload, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Profile berhasil ditambahkan.");
          showSuccessToast("Profile berhasil ditambahkan");
          navigate("/master-data/profiles");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan profile.");
          showErrorToast(apiMessage || "Gagal menambahkan profile");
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
          to="/master-data/profiles"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Profile" : "Tambah Profile"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi data profile dan akun pengguna"
              : "Isi data profile baru dan akun pengguna langsung dibuat"}
          </p>
        </div>
      </div>

      {/* Linked User Account Info Banner (Edit Mode) */}
      {isEditMode && profileData?.user && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Akun Pengguna Tertaut
              </span>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {profileData.user.email}
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono bg-white/70 dark:bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
            ID: {profileData.user.id}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {/* SECTION 1: Informasi Profile */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                <User className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Data Profil Pengguna
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Identitas dan biodata lengkap pengguna
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
            {/* Nama Profile */}
            <FormField label="Nama Lengkap" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: Budi Santoso"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
            </FormField>

            {/* Nomor Telepon */}
            <FormField label="Nomor Telepon" required error={errors.phone?.message}>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="Contoh: 081234567890"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.phone ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
            </FormField>

            {/* Role / Tipe User */}
            <FormField label="Role Pengguna" required error={errors.role_id?.message}>
              <div className="flex flex-wrap gap-2">
                {roleOptions.map((r) => {
                  const isSelected = selectedRoleId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setValue("role_id", r.id, { shouldValidate: true });
                        setValue("user_type", r.value, { shouldValidate: true });
                      }}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "border-2 border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                          : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </FormField>

            {/* Jenis Kelamin */}
            <FormField label="Jenis Kelamin" required error={errors.gender?.message}>
              <div className="flex gap-2">
                {([
                  { value: "male", label: "Laki-Laki" },
                  { value: "female", label: "Perempuan" },
                ] as const).map((g) => {
                  const isSelected = watch("gender") === g.value;
                  return (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => setValue("gender", g.value, { shouldValidate: true })}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "border-2 border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                          : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </FormField>

            {/* Tanggal Lahir dengan DatePickerInput & Popover Calendar */}
            <FormField label="Tanggal Lahir" required error={errors.birthdate?.message}>
              <DatePickerInput
                id="birthdate"
                value={watch("birthdate")}
                onChange={(val) => setValue("birthdate", val, { shouldValidate: true })}
                error={Boolean(errors.birthdate)}
                placeholder="YYYY-MM-DD"
              />
            </FormField>

            {/* Pendidikan */}
            <FormField label="Pendidikan" error={errors.education?.message}>
              <Input
                id="education"
                {...register("education")}
                placeholder="Contoh: High School, S1 Pendidikan"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>

            {/* Alamat */}
            <FormField label="Alamat" required error={errors.address?.message}>
              <Textarea
                id="address"
                {...register("address")}
                placeholder="Alamat lengkap pengguna..."
                rows={2}
                className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>

            {/* Status */}
            <FormField label="Status" required error={errors.status?.message}>
              <div className="flex gap-2">
                {([
                  { value: "active", label: "Aktif", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
                  { value: "inactive", label: "Nonaktif", color: "#dc2626", bg: "rgba(239,68,68,0.1)" },
                ] as const).map((s) => {
                  const isActive = watch("status") === s.value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setValue("status", s.value, { shouldValidate: true })}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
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

            {/* Pengaturan Honor & Rekening Tentor */}
            {userType === "tentor" && (
              <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                    Pengaturan Honor & Rekening Bank Tentor
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Tarif dasar per jam untuk kalkulasi slip gaji otomatis dan info rekening tujuan transfer.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Tarif Dasar per Jam (Rp)" error={errors.hourly_rate?.message}>
                    <Input
                      type="number"
                      min="0"
                      step="1000"
                      {...register("hourly_rate", { valueAsNumber: true })}
                      placeholder="Contoh: 50000"
                      className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                    />
                  </FormField>

                  <FormField label="Nama Bank Tentor" error={errors.bank_name?.message}>
                    <Input
                      type="text"
                      {...register("bank_name")}
                      placeholder="Contoh: BCA / Mandiri / BRI"
                      className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                    />
                  </FormField>

                  <FormField label="Nomor Rekening" error={errors.bank_account_number?.message}>
                    <Input
                      type="text"
                      {...register("bank_account_number")}
                      placeholder="Nomor rekening bank..."
                      className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                    />
                  </FormField>

                  <FormField label="Nama Pemilik Rekening" error={errors.bank_account_holder?.message}>
                    <Input
                      type="text"
                      {...register("bank_account_holder")}
                      placeholder="Nama sesuai buku tabungan..."
                      className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                    />
                  </FormField>
                </div>
              </div>
            )}

            {/* Program - hanya muncul jika user_type === "student" */}
            {userType === "student" && (
              <div className="sm:col-span-2">
                <FormField
                  label="Program Belajar"
                  required
                  error={errors.program_ids?.message as string | undefined}
                >
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 -mt-0.5 mb-1.5">
                    Pilih satu atau lebih program bimbingan belajar yang diikuti siswa ini.
                  </p>
                  <Combobox
                    multiple
                    autoHighlight
                    items={programItems}
                    value={selectedProgramIds}
                    onValueChange={(val) =>
                      setValue("program_ids", val as string[], { shouldValidate: true })
                    }
                  >
                    <ComboboxChips
                      ref={programAnchor}
                      className={`w-full min-h-[44px] ${
                        errors.program_ids
                          ? "border-red-400 dark:border-red-500 focus-within:border-red-400"
                          : ""
                      }`}
                    >
                      <ComboboxValue>
                        {(values) => (
                          <>
                            {(values as string[]).map((id) => (
                              <ComboboxChip key={id} className="gap-1.5 py-1">
                                <BookOpen className="h-3 w-3 text-blue-500 shrink-0" />
                                {getProgramName(id)}
                              </ComboboxChip>
                            ))}
                            <ComboboxChipsInput
                              placeholder={
                                loadingPrograms
                                  ? "Memuat program..."
                                  : selectedProgramIds.length === 0
                                    ? "Cari dan pilih program..."
                                    : ""
                              }
                              disabled={loadingPrograms}
                            />
                          </>
                        )}
                      </ComboboxValue>
                    </ComboboxChips>
                    <ComboboxContent anchor={programAnchor}>
                      <ComboboxEmpty>
                        {loadingPrograms ? "Memuat program..." : "Program tidak ditemukan."}
                      </ComboboxEmpty>
                      <ComboboxList>
                        {(id) => (
                          <ComboboxItem key={id as string} value={id as string}>
                            {getProgramName(id as string)}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </FormField>
              </div>
            )}

            {/* Siswa (Anak / Wali) - hanya muncul jika user_type === "parent" */}
            {userType === "parent" && (
              <div className="sm:col-span-2">
                <FormField
                  label="Siswa yang Diwakili"
                  required
                  error={errors.student_ids?.message as string | undefined}
                >
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 -mt-0.5 mb-1.5">
                    Pilih satu atau lebih siswa yang terhubung dengan akun orang tua / wali murid ini.
                  </p>
                  <Combobox
                    multiple
                    autoHighlight
                    items={studentItems}
                    value={selectedStudentIds}
                    onValueChange={(val) =>
                      setValue("student_ids", val as string[], { shouldValidate: true })
                    }
                  >
                    <ComboboxChips
                      ref={studentAnchor}
                      className={`w-full min-h-[44px] ${
                        errors.student_ids
                          ? "border-red-400 dark:border-red-500 focus-within:border-red-400"
                          : ""
                      }`}
                    >
                      <ComboboxValue>
                        {(values) => (
                          <>
                            {(values as string[]).map((id) => (
                              <ComboboxChip key={id} className="gap-1.5 py-1">
                                <User className="h-3 w-3 text-sky-500 shrink-0" />
                                {getStudentLabel(id)}
                              </ComboboxChip>
                            ))}
                            <ComboboxChipsInput
                              placeholder={
                                loadingStudents
                                  ? "Memuat daftar siswa..."
                                  : selectedStudentIds.length === 0
                                    ? "Cari dan pilih siswa..."
                                    : ""
                              }
                              disabled={loadingStudents}
                            />
                          </>
                        )}
                      </ComboboxValue>
                    </ComboboxChips>
                    <ComboboxContent anchor={studentAnchor}>
                      <ComboboxEmpty>
                        {loadingStudents ? "Memuat siswa..." : "Siswa tidak ditemukan."}
                      </ComboboxEmpty>
                      <ComboboxList>
                        {(id) => (
                          <ComboboxItem key={id as string} value={id as string}>
                            {getStudentLabel(id as string)}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </FormField>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SECTION 2: Informasi Akun Login (User) */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Akun Login (User CBT)
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                  {isEditMode
                    ? "Kelola email login dan ubah kata sandi akun pengguna ini"
                    : "Akun login pengguna otomatis dibuat bersamaan dengan profil ini"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
            {/* Email */}
            <FormField label="Email Akun" required error={errors.email?.message}>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="contoh: user@cbt.com"
                  className={`h-10 pl-9.5 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.email ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
              </div>
            </FormField>

            {/* Password */}
            <FormField label="Kata Sandi (Password)" error={errors.password?.message}>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  placeholder={
                    isEditMode
                      ? "Kosongkan jika tidak ingin mengubah password"
                      : "Default: password (kosongkan jika pakai default)"
                  }
                  className={`h-10 pl-9.5 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                    errors.password ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
                />
              </div>
              <p className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-1">
                {isEditMode
                  ? "Kosongkan jika tidak ingin mengubah kata sandi akun ini."
                  : "Jika dikosongkan, kata sandi awal otomatis diset: password"}
              </p>
            </FormField>
          </CardContent>
        </Card>

        {/* Buttons */}
        <div className="flex justify-end items-center gap-3 mt-1">
          <Link
            to="/master-data/profiles"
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
      </form>
    </div>
  );
}