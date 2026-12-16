import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRoles } from "@/features/master-data/role/hooks/useRoles";
import { profileSchema, type ProfileFormValues } from "../../schemas/profile.schema";
import type { Profile } from "../../types/profile.types";
import { useAuthStore } from "@/store/auth.store";
import { ProfileHeaderForm, type RoleOption } from "./ProfileHeaderForm";
import { ProfileAccountForm } from "./ProfileAccountForm";

export interface ProfileSubmitPayload extends Omit<ProfileFormValues, "user_type"> {
  role_id: string;
  program_ids: string[];
  program_enrollments: Array<{
    program_id: string;
    billing_cycle: "daily" | "weekly" | "monthly" | "custom";
    custom_price: number | null;
  }>;
  student_ids: string[];
  session_rate: number;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_holder: string | null;
  password?: string;
}

interface ProfileFormProps {
  initialData?: Profile | null;
  isEditMode?: boolean;
  isSubmitting?: boolean;
  onSubmit: (payload: ProfileSubmitPayload) => void;
}

export function ProfileForm({
  initialData,
  isEditMode = false,
  isSubmitting = false,
  onSubmit,
}: ProfileFormProps) {
  const authUser = useAuthStore((state) => state.user);
  const authRole = useAuthStore((state) => state.role);

  const roleName = (
    typeof authUser?.role === "string"
      ? authUser.role
      : authUser?.role?.name || authUser?.profile?.user_type || authRole || ""
  ).toLowerCase();

  const isOwner = roleName === "owner" || authUser?.profile?.user_type === "owner";

  const { data: rolesData } = useRoles({ all: true });

  const ALL_ROLES: RoleOption[] = useMemo(() => {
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
    if (isOwner) return ALL_ROLES;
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
      session_rate: undefined,
      bank_name: "",
      bank_account_number: "",
      bank_account_holder: "",
      program_ids: [],
      program_enrollments: [],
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
    if (initialData) {
      const resolvedRoleName = (
        initialData.role?.name ||
        initialData.user_type ||
        "student"
      ).toLowerCase();
      const matchedRoleId =
        initialData.role_id ||
        initialData.role?.id ||
        ALL_ROLES.find((r) => r.value === resolvedRoleName)?.id ||
        "";
      reset({
        role_id: matchedRoleId,
        user_type: resolvedRoleName,
        name: initialData.name || "",
        phone: initialData.phone || "",
        gender: (initialData.gender as "male" | "female") || "male",
        birthdate: initialData.birthdate || "",
        address: initialData.address || "",
        education: initialData.education || "",
        status: (initialData.status as "active" | "inactive") || "active",
        session_rate: initialData.session_rate ? Number(initialData.session_rate) : undefined,
        bank_name: initialData.bank_name || "",
        bank_account_number: initialData.bank_account_number || "",
        bank_account_holder: initialData.bank_account_holder || "",
        program_ids: initialData.programs?.map((p) => p.id) ?? [],
        program_enrollments:
          initialData.program_enrollments && initialData.program_enrollments.length > 0
            ? initialData.program_enrollments.map((pe) => ({
                program_id: pe.program_id,
                billing_cycle: pe.billing_cycle || "monthly",
                custom_price: pe.custom_price ?? null,
              }))
            : (initialData.programs?.map((p) => ({
                program_id: p.id,
                billing_cycle: "monthly" as const,
                custom_price: null,
              })) ?? []),
        student_ids: initialData.students?.map((s) => s.id) ?? [],
        email: initialData.user?.email || "",
        password: "",
      });
    }
  }, [initialData, ALL_ROLES, reset]);

  const handleFormSubmit = (formData: ProfileFormValues) => {
    const resolvedType = (
      ALL_ROLES.find((r) => r.id === formData.role_id)?.value ||
      formData.user_type ||
      ""
    ).toLowerCase();

    const payload: ProfileSubmitPayload = {
      ...formData,
      role_id: formData.role_id,
      program_ids: resolvedType === "student" ? (formData.program_ids ?? []) : [],
      program_enrollments:
        resolvedType === "student"
          ? (formData.program_enrollments ?? []).map((pe) => ({
              program_id: pe.program_id,
              billing_cycle: pe.billing_cycle || "monthly",
              custom_price:
                pe.custom_price !== undefined && pe.custom_price !== null
                  ? Number(pe.custom_price)
                  : null,
            }))
          : [],
      student_ids: resolvedType === "parent" ? (formData.student_ids ?? []) : [],
      session_rate: resolvedType === "tentor" && formData.session_rate ? Number(formData.session_rate) : 0,
      bank_name: resolvedType === "tentor" ? formData.bank_name || null : null,
      bank_account_number: resolvedType === "tentor" ? formData.bank_account_number || null : null,
      bank_account_holder: resolvedType === "tentor" ? formData.bank_account_holder || null : null,
    };
    delete (payload as Partial<ProfileFormValues>).user_type;

    if (!payload.password) {
      delete payload.password;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="flex flex-col gap-5">
      <ProfileHeaderForm
        register={register}
        setValue={setValue}
        watch={watch}
        errors={errors}
        roleOptions={roleOptions}
        selectedRoleId={selectedRoleId}
        userType={userType}
        initialData={initialData}
      />

      <ProfileAccountForm
        register={register}
        errors={errors}
        isEditMode={isEditMode}
      />

      <div className="flex justify-end items-center gap-3 mt-1">
        <Link
          to="/master-data/profiles"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
        >
          Batal
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-blue-600 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting ? (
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
  );
}
