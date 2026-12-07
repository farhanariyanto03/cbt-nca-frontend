import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Loader2,
  Save,
  X,
  ShieldCheck,
  Shield,
  Users,
  Info,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRole, useCreateRole, useUpdateRole } from "../hooks/useRoles";
import { usePermissions } from "../hooks/usePermissions";
import { roleSchema, type RoleFormValues } from "../schemas/role.schema";
import { PermissionSelector } from "../components/PermissionSelector";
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

// Tips shown on the info panel
const TIPS = [
  "Nama role harus unik dan lowercase, contoh: admin, tentor",
  "Pilih hanya permission yang benar-benar dibutuhkan role ini",
  "Permission 'Menu' wajib dicentang agar fitur bisa diakses di sidebar",
  "Gunakan tombol 'Hanya Lihat' untuk role yang bersifat read-only",
  "Role yang sudah disimpan bisa diubah kapan saja dari tabel role",
];

export default function RoleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);
  usePageTitle(isEditMode ? "Ubah Role" : "Tambah Role");

  const { data: roleResponse, isLoading: isLoadingRole } = useRole(id);
  const roleData = roleResponse?.data;

  const { data: permissionsResponse, isLoading: isLoadingPermissions } =
    usePermissions();

  const { mutate: createRole, isPending: isCreating } = useCreateRole();
  const { mutate: updateRole, isPending: isUpdating } = useUpdateRole();

  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: "", permissions: [] },
  });

  const selectedPermissions = watch("permissions") || [];
  const roleName = watch("name");

  const totalPermissions =
    permissionsResponse?.data?.permissions?.length ??
    Object.values(permissionsResponse?.data?.grouped ?? {}).flat().length;
  const selectedCount = selectedPermissions.length;
  const progressPct =
    totalPermissions > 0
      ? Math.round((selectedCount / totalPermissions) * 100)
      : 0;

  useEffect(() => {
    if (roleData) {
      const assignedPermissions =
        roleData.permission_names && roleData.permission_names.length > 0
          ? roleData.permission_names
          : roleData.permissions?.map((p) => p.name) || [];
      reset({ name: roleData.name || "", permissions: assignedPermissions });
    }
  }, [roleData, reset]);

  const onSubmit = (formData: RoleFormValues) => {
    if (isEditMode && id) {
      updateRole(
        { id, payload: formData },
        {
          onSuccess: () => {
            showSuccessAlert("Berhasil!", "Role berhasil diperbarui.");
            showSuccessToast("Role berhasil diperbarui");
            navigate("/master-data/roles");
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } })
                  .response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui role.");
            showErrorToast(apiMessage || "Gagal memperbarui role");
          },
        }
      );
    } else {
      createRole(formData, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Role berhasil ditambahkan.");
          showSuccessToast("Role berhasil ditambahkan");
          navigate("/master-data/roles");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } })
                .response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan role.");
          showErrorToast(apiMessage || "Gagal menambahkan role");
        },
      });
    }
  };

  if (isEditMode && isLoadingRole) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/*  Page Header  */}
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/roles"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {isEditMode ? "Ubah Role" : "Tambah Role"}
          </h1>
          <p className="text-[13px] text-slate-400">
            {isEditMode
              ? "Perbarui informasi nama role dan hak akses permissions pengguna"
              : "Isi nama role dan tentukan hak akses permissions untuk role baru"}
          </p>
        </div>
      </div>

      {/*  Two-column layout  */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start"
      >
        {/* ══ LEFT: Info Panel ══ */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-6">
          {/* Role preview card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            {/* Gradient banner */}
            <div className="h-24 bg-linear-to-br from-blue-600 via-indigo-600 to-purple-600 relative">
              <div className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              {/* floating icon */}
              <div className="absolute -bottom-5 left-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white dark:bg-slate-900 shadow-md border border-slate-100 dark:border-slate-800">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
            </div>

            <div className="px-5 pt-8 pb-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-0.5">
                {isEditMode ? "Mengubah role" : "Role baru"}
              </p>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 break-all">
                {roleName || (
                  <span className="text-slate-400 italic font-normal text-base">
                    Belum ada nama...
                  </span>
                )}
              </h2>

              {/* Permission count stats */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3 text-center">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                    {selectedCount}
                  </p>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Dipilih
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-3 text-center">
                  <p className="text-2xl font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {totalPermissions}
                  </p>
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Tersedia
                  </p>
                </div>
              </div>

              {/* Global progress bar */}
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {progressPct === 0
                      ? "Belum ada yang dipilih"
                      : progressPct === 100
                        ? "Semua hak akses aktif ✓"
                        : `${progressPct}% hak akses aktif`}
                  </span>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${progressPct === 100
                        ? "text-emerald-600 dark:text-emerald-400"
                        : progressPct > 0
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-slate-400"
                      }`}
                  >
                    {selectedCount}/{totalPermissions}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${progressPct === 0
                        ? "bg-slate-300 dark:bg-slate-700"
                        : progressPct < 40
                          ? "bg-amber-400"
                          : progressPct < 80
                            ? "bg-blue-500"
                            : "bg-emerald-500"
                      }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Info & tips card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-500 shrink-0" />
              <h3 className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                Panduan Pengisian
              </h3>
            </div>
            <ul className="space-y-2.5">
              {TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <div className="mt-0.5 shrink-0 h-4 w-4 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center">
                    <span className="text-[9px] font-bold text-blue-600 dark:text-blue-400">
                      {i + 1}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tip}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Action stat: modules */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-5">
            <div className="flex items-center gap-2 mb-3">
              <Users className="h-4 w-4 text-purple-500 shrink-0" />
              <h3 className="text-[13px] font-bold text-slate-800 dark:text-slate-100">
                Ringkasan Modul
              </h3>
            </div>
            <div className="max-h-[280px] overflow-y-auto pr-1">
              {Object.entries(permissionsResponse?.data?.grouped ?? {}).map(
                ([feature, items]) => {
                  const modSelected = (items as { name: string }[]).filter((p) =>
                    selectedPermissions.includes(p.name)
                  ).length;
                  const modTotal = (items as { name: string }[]).length;
                  const isComplete = modSelected === modTotal && modTotal > 0;
                  return (
                    <div
                      key={feature}
                      className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isComplete ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                        )}
                        <span className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate capitalize">
                          {feature.replace(/-/g, " ")}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold tabular-nums text-slate-400 shrink-0 ml-2">
                        {modSelected}/{modTotal}
                      </span>
                    </div>
                  );
                }
              )}
            </div>

          </div>
        </div>

        {/* ══ RIGHT: Form Panel ══ */}
        <div className="flex flex-col gap-4">
          {/* Nama Role */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/50">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-[14px] font-bold text-slate-900 dark:text-slate-100">
                  Informasi Role
                </h2>
                <p className="text-[11.5px] text-slate-400">
                  Nama identitas role unik di sistem
                </p>
              </div>
            </div>

            <FormField label="Nama Role" required error={errors.name?.message}>
              <Input
                id="name"
                {...register("name")}
                placeholder="Contoh: admin, tentor, student, tutor..."
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.name
                    ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100"
                    : ""
                  }`}
              />
            </FormField>
          </div>

          {/* Permission Selector */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6">
            <PermissionSelector
              permissions={permissionsResponse?.data?.permissions}
              groupedPermissions={permissionsResponse?.data?.grouped}
              selectedPermissions={selectedPermissions}
              onChange={(newPerms) => {
                setValue("permissions", newPerms, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              }}
              isLoading={isLoadingPermissions}
              error={errors.permissions?.message}
            />
          </div>

          {/* Action buttons */}
          <div className="flex justify-end items-center gap-3 pb-6">
            <Link
              to="/master-data/roles"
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
                  Simpan Role
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
