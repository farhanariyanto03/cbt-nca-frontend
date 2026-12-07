import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";
import { useMyProfile } from "../hooks/useMyProfile";
import { ProfileHeaderCard } from "../components/ProfileHeaderCard";
import { ProfileAccountCard } from "../components/ProfileAccountCard";
import { ProfileForm } from "../components/ProfileForm";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  usePageTitle("Profile");
  const navigate = useNavigate();

  const authStoreUser = useAuthStore((s) => s.user);
  const authStoreName = useAuthStore((s) => s.name);
  const authStorePhone = useAuthStore((s) => s.phone);

  const { data: myProfileUser } = useMyProfile();

  // Pastikan data query benar-benar sesuai dengan sesi user yang sedang aktif
  const isMatchingUser = Boolean(
    myProfileUser &&
      authStoreUser &&
      (myProfileUser.id === authStoreUser.id ||
        myProfileUser.email === authStoreUser.email)
  );

  const activeUser = (isMatchingUser ? myProfileUser : authStoreUser) ?? null;
  const activeProfile = activeUser?.profile;

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header with Back Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            className="h-10 w-10 rounded-xl border-slate-200 bg-white shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600 dark:text-slate-300" />
          </Button>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Pengaturan Profil
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kelola informasi identitas pribadi dan detail akun Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Hero Banner Header */}
      <ProfileHeaderCard user={activeUser} />

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Kolom Kiri: Detail Akun & Program (col-span-4) */}
        <div className="lg:col-span-4 space-y-6">
          <ProfileAccountCard user={activeUser} />
        </div>

        {/* Kolom Kanan: Form Edit Biodata (col-span-8) */}
        <div className="lg:col-span-8">
          <ProfileForm
            profile={activeProfile}
            fallbackName={authStoreName || activeUser?.name || ""}
            fallbackPhone={authStorePhone || ""}
            user={activeUser}
          />
        </div>
      </div>
    </div>
  );
}
