import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useCreateProfile } from "../hooks/useProfiles";
import { ProfileForm, type ProfileSubmitPayload } from "../components/form/ProfileForm";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";

export default function ProfileCreatePage() {
  usePageTitle("Tambah Profil");
  const navigate = useNavigate();
  const { mutate: createProfile, isPending } = useCreateProfile();

  const handleCreate = (payload: ProfileSubmitPayload) => {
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
  };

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
            Tambah Profile
          </h1>
          <p className="text-[13px] text-slate-400">
            Isi data profile baru dan akun pengguna langsung dibuat
          </p>
        </div>
      </div>

      <ProfileForm onSubmit={handleCreate} isSubmitting={isPending} />
    </div>
  );
}
