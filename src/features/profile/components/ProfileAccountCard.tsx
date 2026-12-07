import { KeyRound, BookOpen, CheckCircle2, AlertCircle } from "lucide-react";
import type { AuthUser } from "@/features/auth/types/auth.types";

interface ProfileAccountCardProps {
  user?: AuthUser | null;
}

export function ProfileAccountCard({ user }: ProfileAccountCardProps) {
  const profile = user?.profile;
  const programs = profile?.programs || [];
  const isStudent =
    (user?.role &&
      typeof user.role === "string" &&
      ["student", "siswa", "peserta"].includes(user.role.toLowerCase())) ||
    (profile?.user_type === "student");

  return (
    <div className="space-y-6">
      {/* Detail Akun & Keamanan */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
          <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Detail Akun Login
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Informasi autentikasi yang digunakan untuk masuk ke portal CBT.
        </p>

        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800/60 dark:bg-slate-800/40">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Email Terdaftar
            </span>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {user?.email || "-"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Terverifikasi
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100/70 bg-blue-50/50 p-3 text-xs text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-300">
            <div className="flex gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Email dan role akun diatur oleh owner instansi. Hubungi owner jika membutuhkan perubahan data akun login.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Program yang Diikuti (Khusus Siswa) */}
      {isStudent && programs.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Program Terdaftar
            </h3>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              {programs.length} Program
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Paket dan program bimbingan ujian yang saat ini Anda ikuti.
          </p>

          <div className="mt-4 space-y-2.5">
            {programs.map((prog) => (
              <div
                key={prog.id}
                className="group flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-200 hover:bg-white dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:border-slate-700"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 font-bold dark:bg-indigo-900/50 dark:text-indigo-300">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {prog.name}
                  </h4>
                  {prog.description && (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {prog.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
