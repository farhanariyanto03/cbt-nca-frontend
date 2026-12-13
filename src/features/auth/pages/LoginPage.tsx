import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";
import { useLogin } from "../hooks/useAuth";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function LoginPage() {
  usePageTitle("Login");
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      remember_me: true,
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  const isLoading = isSubmitting || loginMutation.isPending;

  const errorData = (loginMutation.error as any)?.response?.data;
  const isAlreadyLoggedInPrompt =
    (loginMutation.error as any)?.response?.status === 409 &&
    (errorData?.requires_force || errorData?.code === "ALREADY_LOGGED_IN");

  const apiError =
    loginMutation.error && !isAlreadyLoggedInPrompt
      ? errorData?.message ||
        (loginMutation.error as any)?.message ||
        "Email atau password yang Anda masukkan salah. Silakan periksa kembali."
      : null;

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-center justify-between bg-[#081730] bg-cover bg-center bg-no-repeat px-4 py-8 sm:px-6 font-sans"
      style={{ backgroundImage: `url('/images/bg-login.jpeg')` }}
    >
      {/* Subtle dark navy overlay for contrast across viewports */}
      <div className="pointer-events-none fixed inset-0 bg-[#061228]/35" />

      {/* Top spacer to vertically center card */}
      <div className="hidden sm:block" />

      {/* Centered Login Card */}
      <div className="relative z-10 w-full max-w-[440px] my-auto">
        <div className="rounded-3xl border border-white/60 bg-white/95 p-7 sm:p-9 shadow-[0_24px_70px_rgba(2,6,23,0.45)] backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/95 space-y-6">
          {/* Brand Logo & Subtitle */}
          <div className="flex flex-col items-center text-center">
            <img
              src="/icons/logo3.png"
              alt="NCA Logo"
              className="h-20 sm:h-24 w-auto object-contain dark:hidden"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <img
              src="/icons/logo2.png"
              alt="NCA Logo"
              className="hidden h-20 sm:h-24 w-auto object-contain dark:block"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            {/* <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Portal Ujian &amp; Akademik
            </p> */}
          </div>

          {/* Welcome Heading */}
          <div className="text-center space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Selamat Datang di Portal CBT
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
              Silakan masuk ke akun Anda untuk memulai ujian atau latihan soal.
            </p>
          </div>

          {/* Error Banner */}
          {apiError && (
            <div className="flex items-start gap-3 rounded-2xl bg-red-50 dark:bg-red-950/50 p-3.5 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 animate-in fade-in slide-in-from-top-2 duration-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
              <div className="flex-1 leading-relaxed">
                <span className="font-semibold block text-red-700 dark:text-red-300 mb-0.5">
                  Gagal Masuk
                </span>
                {apiError}
              </div>
            </div>
          )}

          {/* Login Form */}
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Akun
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  disabled={isLoading}
                  {...register("email")}
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder-slate-500 disabled:opacity-60 disabled:cursor-not-allowed ${
                    errors.email
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500 dark:focus:ring-red-900/30"
                      : "border-slate-200 focus:border-blue-600 focus:ring-blue-500/15 dark:border-slate-700/80 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
                  }`}
                  placeholder="nama@email.com"
                />
              </div>
              {errors.email && (
                <p className="text-xs font-medium text-red-500 animate-in fade-in mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={isLoading}
                  {...register("password")}
                  className={`h-11 w-full rounded-xl border bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder-slate-500 disabled:opacity-60 disabled:cursor-not-allowed ${
                    errors.password
                      ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500 dark:focus:ring-red-900/30"
                      : "border-slate-200 focus:border-blue-600 focus:ring-blue-500/15 dark:border-slate-700/80 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
                  }`}
                  placeholder="Masukkan kata sandi"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition focus:outline-none cursor-pointer"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  <span className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50 transition">
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </span>
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-red-500 animate-in fade-in mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 transition-all duration-200 active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Masuk...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Support Notice */}
          <p className="text-center text-xs text-slate-400 dark:text-slate-500 pt-1">
            Kesulitan mengakses akun? Hubungi admin atau tentor Anda.
          </p>
        </div>
      </div>

      {/* Bottom Copyright Footer */}
      <footer className="relative z-10 pt-6 text-center text-xs text-slate-300/80">
        © 2026 Nusantara Course Academy • v1.0
      </footer>
    </div>
  );
}
