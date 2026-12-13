import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Mail, UserCheck } from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import { useProfile, useUpdateProfile } from "../hooks/useProfiles";
import { ProfileForm, type ProfileSubmitPayload } from "../components/form/ProfileForm";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";

export default function ProfileEditPage() {
  usePageTitle("Ubah Profil");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: profileResponse, isLoading } = useProfile(id);
  const profileData = profileResponse?.data;
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const handleUpdate = (payload: ProfileSubmitPayload) => {
    if (!id) return;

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
  };

  if (isLoading) {
    return <FormSkeleton />;
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      <div className="flex items-center gap-4">
        <Link
          to="/master-data/profiles"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Ubah Profile
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui informasi data profile dan akun pengguna
          </p>
        </div>
      </div>

      {profileData?.user && (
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

      <ProfileForm
        initialData={profileData}
        isEditMode
        onSubmit={handleUpdate}
        isSubmitting={isPending}
      />
    </div>
  );
}
