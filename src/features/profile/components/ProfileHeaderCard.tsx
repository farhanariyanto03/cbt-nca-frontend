import { User, Phone, ShieldCheck, GraduationCap } from "lucide-react";
import type { AuthUser } from "@/features/auth/types/auth.types";
import { StatusBadge } from "@/components/ui/status-badge";

interface ProfileHeaderCardProps {
  user?: AuthUser | null;
}

export function ProfileHeaderCard({ user }: ProfileHeaderCardProps) {
  const profile = user?.profile;
  const displayName = profile?.name || user?.name || user?.username || "Pengguna";
  const email = user?.email || "-";
  const roleName =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name || "User";
  const status = profile?.status || "active";

  // Ambil inisial nama (maks 2 huruf)
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("") || "U";

  const getRoleBadgeColor = (role: string) => {
    const r = role.toLowerCase();
    if (r.includes("admin") || r.includes("superadmin")) {
      return "bg-blue-500/10 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-800";
    }
    if (r.includes("student") || r.includes("siswa") || r.includes("peserta")) {
      return "bg-indigo-500/10 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-800";
    }
    return "bg-amber-500/10 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-800";
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
      {/* Background subtle linear decoration */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-linear-to-br from-blue-500/10 to-indigo-500/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-linear-to-tr from-sky-500/10 to-blue-500/10 blur-2xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* Avatar with Initials */}
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-linear-to-tr from-blue-600 to-indigo-600 text-3xl font-black tracking-wider text-white shadow-lg shadow-blue-500/20 ring-4 ring-white dark:ring-slate-800">
          {initials}
        </div>

        {/* User Identity Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {displayName}
            </h2>
            <StatusBadge status={status} />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeColor(
                roleName
              )}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="capitalize">{roleName}</span>
            </span>

            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="truncate">{email}</span>
          </div>

          {/* Quick Meta Highlights */}
          <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 pt-1 text-xs text-slate-600 dark:text-slate-300">
            {profile?.phone && (
              <div className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{profile.phone}</span>
              </div>
            )}
            {profile?.gender && (
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span>{profile.gender === "male" ? "Laki-laki" : "Perempuan"}</span>
              </div>
            )}
            {profile?.education && (
              <div className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                <span>{profile.education}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
