import { useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import { useUser, useCreateUser, useUpdateUser } from "../hooks/useUsers";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import { useRoles } from "@/features/master-data/role/hooks/useRoles";
import {
  createUserSchema,
  updateUserSchema,
  type UserFormValues,
} from "../schemas/user.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";

type ComboboxOption = {
  value: string | number;
  label: string;
};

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

export default function UserFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Pengguna" : "Tambah Pengguna");

  const authUser = useAuthStore((state) => state.user);
  const authRole = useAuthStore((state) => state.role);

  const roleName = (
    typeof authUser?.role === "string"
      ? authUser.role
      : authUser?.role?.name || authUser?.profile?.user_type || authRole || ""
  ).toLowerCase();

  const isOwner = roleName === "owner" || authUser?.profile?.user_type === "owner";

  const { data: userResponse, isLoading: isLoadingUser } = useUser(id);
  const userData = userResponse?.data;

  // Fetch profiles & roles for Combobox options
  const { data: profilesResponse } = useProfiles({ per_page: 100 });
  const { data: rolesResponse } = useRoles({ per_page: 100 });

  const profileItems: ComboboxOption[] = useMemo(() => {
    if (!profilesResponse?.data || !Array.isArray(profilesResponse.data)) return [];
    let list = profilesResponse.data;
    if (isOwner) {
      list = list.filter((p) => {
        const type = (p.user_type || "").toLowerCase().trim();
        return (
          type === "student" ||
          type === "tentor" ||
          (isEditMode && String(p.id) === String(userData?.profile_id))
        );
      });
    }
    return list.map((p) => ({
      value: String(p.id),
      label: `${p.name} (${p.user_type})`,
    }));
  }, [profilesResponse, isOwner, isEditMode, userData?.profile_id]);

  const roleItems: ComboboxOption[] = useMemo(() => {
    if (!rolesResponse?.data || !Array.isArray(rolesResponse.data)) return [];
    let list = rolesResponse.data;
    if (isOwner) {
      list = list.filter((r) => {
        const name = (r.name || "").toLowerCase().trim();
        return (
          name === "tentor" ||
          name === "student" ||
          (isEditMode && String(r.id) === String(userData?.role_id))
        );
      });
    }
    return list.map((r) => ({
      value: r.id,
      label: r.name,
    }));
  }, [rolesResponse, isOwner, isEditMode, userData?.role_id]);

  const { mutate: createUser, isPending: isCreating } = useCreateUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(isEditMode ? updateUserSchema : createUserSchema),
    defaultValues: {
      email: "",
      password: "",
      profile_id: "",
      role_id: "",
    },
  });

  useEffect(() => {
    if (userData) {
      reset({
        email: userData.email || "",
        password: "",
        profile_id: userData.profile_id || userData.profile?.id || "",
        role_id: userData.role_id || (userData.role?.id ? String(userData.role.id) : ""),
      });
    }
  }, [userData, reset]);

  const selectedProfileId = watch("profile_id");
  const selectedRoleId = watch("role_id");

  useEffect(() => {
    if (isOwner && selectedRoleId && roleItems.length > 0) {
      const exists = roleItems.some((r) => String(r.value) === String(selectedRoleId));
      if (!exists) {
        setValue("role_id", "", { shouldValidate: true });
      }
    }
  }, [isOwner, selectedRoleId, roleItems, setValue]);

  const selectedProfileItem = useMemo(() => {
    if (!selectedProfileId) return null;
    return profileItems.find((i) => String(i.value) === String(selectedProfileId)) || null;
  }, [selectedProfileId, profileItems]);

  const selectedRoleItem = useMemo(() => {
    if (!selectedRoleId) return null;
    return roleItems.find((i) => String(i.value) === String(selectedRoleId)) || null;
  }, [selectedRoleId, roleItems]);

  const onSubmit = (formData: UserFormValues) => {
    const payload = {
      email: formData.email,
      ...(formData.password ? { password: formData.password } : {}),
      profile_id: formData.profile_id || null,
      role_id: formData.role_id,
    };

    if (isEditMode && id) {
      updateUser(
        { id, payload },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "User berhasil diperbarui.");
            showSuccessToast("User berhasil diperbarui");
            navigate("/master-data/users");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui user.");
            showErrorToast(apiMessage || "Gagal memperbarui user");
          },
        }
      );
    } else {
      createUser(payload, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "User berhasil ditambahkan.");
          showSuccessToast("User berhasil ditambahkan");
          navigate("/master-data/users");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan user.");
          showErrorToast(apiMessage || "Gagal menambahkan user");
        },
      });
    }
  };

  if (isEditMode && isLoadingUser) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/users"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah User" : "Tambah User"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi data user dan hubungkan dengan profile & role"
              : "Isi data user baru untuk memberikan akses masuk sistem"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {/*  SECTION: Informasi User */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
            {/* Email */}
            <FormField label="Email" required error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="Contoh: user@gmail.com"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.email ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
              />
            </FormField>

            {/* Password */}
            <FormField
              label="Password"
              required={!isEditMode}
              error={errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                {...register("password")}
                placeholder={isEditMode ? "Kosongkan jika tidak ingin mengubah password" : "Minimal 8 karakter"}
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.password ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                  }`}
              />
            </FormField>

            {/* Profile Selection (using Combobox) */}
            <FormField label="Profile" error={errors.profile_id?.message}>
              <Combobox<ComboboxOption>
                items={profileItems}
                value={selectedProfileItem}
                onValueChange={(item) => {
                  setValue("profile_id", item ? String(item.value) : "", { shouldValidate: true });

                  if (item) {
                    const rawProfile = profilesResponse?.data?.find(
                      (p) => String(p.id) === String(item.value)
                    );
                    if (rawProfile?.role_id) {
                      setValue("role_id", String(rawProfile.role_id), { shouldValidate: true });
                    } else {
                      const roleName = (rawProfile?.role?.name || rawProfile?.user_type || "").toLowerCase();
                      if (roleName) {
                        const matchedRole = roleItems.find(
                          (r) => r.label.toLowerCase() === roleName
                        );
                        if (matchedRole) {
                          setValue("role_id", String(matchedRole.value), { shouldValidate: true });
                        }
                      }
                    }
                  }
                }}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
              >
                <ComboboxInput placeholder="Cari & pilih profile..." showClear />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxEmpty>Profile tidak ditemukan</ComboboxEmpty>
                    {profileItems.map((item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </FormField>

            {/* Role Selection (using Combobox) */}
            <FormField label="Role Hak Akses" required error={errors.role_id?.message}>
              <Combobox<ComboboxOption>
                items={roleItems}
                value={selectedRoleItem}
                onValueChange={(item) => {
                  setValue("role_id", item ? String(item.value) : "", { shouldValidate: true });
                }}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
              >
                <ComboboxInput placeholder="Cari & pilih role..." showClear />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxEmpty>Role tidak ditemukan</ComboboxEmpty>
                    {roleItems.map((item) => (
                      <ComboboxItem key={item.value} value={item}>
                        <span className="capitalize">{item.label}</span>
                      </ComboboxItem>
                    ))}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </FormField>

            {/* Buttons */}
            <div className="sm:col-span-2 flex justify-end items-center gap-3 mt-2">
              <Link
                to="/master-data/users"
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
