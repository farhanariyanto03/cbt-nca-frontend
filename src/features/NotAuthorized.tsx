import { createPortal } from "react-dom";
import { ArrowLeft, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLogout } from "@/features/auth/hooks/useAuth";
import usePageTitle from "@/hooks/usePageTitle";

interface NotAuthorizedProps {
  title?: string;
  description?: string;
}

export default function NotAuthorized({
  title = "Akses Ditolak",
  description = "Maaf, Anda tidak memiliki izin atau otorisasi yang cukup untuk mengakses halaman ini. Silakan hubungi Administrator sistem apabila Anda merasa ini adalah sebuah kekeliruan.",
}: NotAuthorizedProps = {}) {
  usePageTitle("403 Akses Ditolak");
  const navigate = useNavigate();
  const { mutate: logoutMutate } = useLogout();

  const content = (
    <div className="fixed inset-0 z-[9999] flex h-dvh w-screen items-center justify-center overflow-hidden bg-linear-to-br from-slate-50 via-white to-red-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 p-4 sm:p-8 font-sans">
      {/* Decorative Orbs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-red-100/50 dark:bg-red-900/20 blur-3xl opacity-60 animate-pulse" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-amber-100/40 dark:bg-amber-900/20 blur-3xl opacity-50 animate-pulse" />

      <div className="relative w-full max-w-2xl flex flex-col items-center text-center gap-4">
        {/* Top: GIF Asset */}
        <div className="shrink-0 flex items-center justify-center select-none">
          <img
            src="/icons/Gemini_Generated_Gif_403.gif"
            alt="403 Access Denied"
            className="w-72 sm:w-96 md:w-[420px] h-auto object-contain mix-blend-multiply brightness-110 contrast-105 dark:mix-blend-normal dark:brightness-100 dark:contrast-100 dark:rounded-2xl"
            style={{
              maskImage:
                "radial-gradient(ellipse 72% 72% at 50% 50%, black 48%, transparent 94%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 72% 72% at 50% 50%, black 48%, transparent 94%)",
            }}
          />
        </div>

        {/* Bottom: Content & Actions */}
        <div className="flex flex-col items-center">
          <span className="inline-block text-[10px] font-bold tracking-[0.2em] text-red-500 uppercase bg-red-50 dark:bg-red-950/60 border border-red-100 dark:border-red-900/50 px-3 py-1 rounded-full">
            Error 403 • Restricted Access
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-3">
            {title}
          </h1>
          <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>

          <div className="mt-5 flex flex-col items-start text-left gap-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/60 text-[10px] font-bold text-red-600 dark:text-red-300">
                1
              </span>
              <span>Akun atau role Anda belum diberikan izin untuk rute/fitur menu ini.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/60 text-[10px] font-bold text-red-600 dark:text-red-300">
                2
              </span>
              <span>Sesi login Anda telah kedaluwarsa atau tidak sesuai dengan hak akses aktif.</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Ke Halaman Sebelumnya
            </button>

            <button
              type="button"
              onClick={() => logoutMutate()}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-600 dark:bg-slate-900 text-xs sm:text-sm font-semibold text-white hover:bg-red-700 hover:text-white active:scale-[0.98] transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={2.5} />
              Logout Sesi
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
}
