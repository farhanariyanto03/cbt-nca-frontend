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
  ShieldCheck,
  Zap,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Swal from "sweetalert2";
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

  // Extract error message from API failure if any
  const apiError = loginMutation.error
    ? ((loginMutation.error as any)?.response?.data?.message ||
      (loginMutation.error as any)?.message ||
      "Email atau password yang Anda masukkan salah. Silakan periksa kembali.")
    : null;

  const handleForgotPassword = () => {
    const isDark = document.documentElement.classList.contains("dark");
    Swal.fire({
      icon: "info",
      title: "Lupa Kata Sandi?",
      html: `
        <div class="text-left text-sm text-slate-600 dark:text-slate-300 space-y-3">
          <p>
            Untuk alasan keamanan integritas asesmen CBT, pengaturan ulang kata sandi dikelola secara terpusat oleh pihak sekolah atau lembaga.
          </p>
          <div class="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <p class="font-semibold text-slate-800 dark:text-slate-100 mb-1">Cara mendapatkan akses kembali:</p>
            <ul class="list-disc pl-4 space-y-1">
              <li>Hubungi <b>Proktor Ujian</b> atau <b>Tentor / Pengawas</b> kelas Anda.</li>
              <li>Atau hubungi <b>Administrator IT Sekolah / Bimbel</b> untuk mengatur ulang kata sandi akun Anda.</li>
            </ul>
          </div>
        </div>
      `,
      confirmButtonText: "Saya Mengerti",
      confirmButtonColor: "#2563eb",
      background: isDark ? "#0f172a" : "#ffffff",
      color: isDark ? "#f8fafc" : "#0f172a",
      customClass: {
        popup: "rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl",
      },
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row font-sans bg-slate-50 dark:bg-slate-950">
      {/* LEFT PANEL: HERO BRANDING (Clean & Modern) */}
      <div className="relative hidden lg:flex lg:w-1/2 xl:w-7/12 flex-col justify-between overflow-hidden bg-linear-to-br from-slate-950 via-slate-900 to-blue-950 p-10 xl:p-14 text-white selection:bg-blue-500 selection:text-white border-r border-slate-800/80">
        {/* Ambient Subtle Glow */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-indigo-600/15 blur-[120px]" />

        {/* Subtle dot pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: "24px 24px",
          }}
        />

        {/* Brand Logo & Name */}
        <div className="relative z-1 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className="flex h-20 w-20  ">
              <img
                src="/icons/logo4.png"
                alt="NCA Logo"
                className="h-full w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const p = e.currentTarget.parentElement;
                  if (p) {
                    p.innerHTML = `<span class="text-lg font-black text-blue-400">N</span>`;
                  }
                }}
              />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">
                NCA <span className="text-blue-400">CBT</span>
              </span>
              <p className="text-xs text-slate-400">Computer-Based Testing System</p>
            </div>
          </div>
        </div>

        {/* Center Minimal Typography & Feature Highlights */}
        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Sistem Ujian Online{" "}
              <span className="bg-linear-to-r from-blue-400 via-sky-300 to-cyan-300 bg-clip-text text-transparent">
                Aman, Cepat
              </span>{" "}
              & Terintegrasi
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Solusi asesmen komprehensif dengan perlindungan anti-kecurangan, penyimpanan otomatis real-time, dan rekapitulasi hasil ujian instan.
            </p>
          </div>

          {/* 3 Minimal Feature Badges */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md hover:bg-white/[0.07] transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Keamanan & Integritas Ujian</p>
                <p className="text-xs text-slate-400">Pengawasan ujian ketat dengan proteksi fokus layar & anti-tab cheating.</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md hover:bg-white/[0.07] transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 shrink-0">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Auto-Save Real-Time</p>
                <p className="text-xs text-slate-400">Setiap jawaban siswa tersimpan otomatis tanpa khawatir koneksi terputus.</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md hover:bg-white/[0.07] transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 shrink-0">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Hasil & Analitik Instan</p>
                <p className="text-xs text-slate-400">Penilaian otomatis dan rekap nilai akurat untuk evaluasi belajar yang objektif.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <p>© 2026 NCA CBT. All rights reserved.</p>
          <div className="flex items-center gap-1.5 text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Versi 1.0.0</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: SEAMLESS LOGIN FORM (NO CARD) */}
      <div className="w-full lg:w-1/2 xl:w-5/12 flex flex-col justify-between px-6 py-8 sm:p-8 lg:p-12 bg-slate-50 dark:bg-slate-950 min-h-screen transition-colors duration-200 overflow-y-auto">
        {/* Mobile Header Logo & Brand (Centered) */}
        <div className="flex lg:hidden flex-col items-center justify-center pt-2 pb-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center mb-2">
            <img
              src="/icons/logo1.png"
              alt="NCA Logo"
              className="h-full w-full object-contain dark:hidden"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const p = e.currentTarget.parentElement;
                if (p) {
                  p.innerHTML = `<span class="text-3xl font-black text-blue-500">N</span>`;
                }
              }}
            />
            <img
              src="/icons/logo4.png"
              alt="NCA Logo"
              className="hidden h-full w-full object-contain dark:block"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                const p = e.currentTarget.parentElement;
                if (p) {
                  p.innerHTML = `<span class="text-3xl font-black text-blue-500">N</span>`;
                }
              }}
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              NCA <span className="text-blue-600 dark:text-blue-400">CBT</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Computer-Based Testing System
            </p>
          </div>
        </div>

        {/* Center Form Section with Card */}
        <div className="my-auto w-full max-w-md mx-auto py-2 sm:py-4">
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900 p-6 sm:p-9 shadow-xl shadow-slate-200/50 dark:shadow-2xl dark:shadow-black/50 space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Masuk ke Akun Anda
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Masukkan email dan kata sandi akun terdaftar Anda untuk mengakses portal ujian.
              </p>
            </div>

            {/* Error Banner */}
            {apiError && (
              <div className="flex items-start gap-3 rounded-2xl bg-red-50 dark:bg-red-950/50 p-4 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 animate-in fade-in slide-in-from-top-2 duration-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                <div className="flex-1 leading-relaxed">
                  <span className="font-semibold block text-red-700 dark:text-red-300 mb-0.5">Gagal Masuk</span>
                  {apiError}
                </div>
              </div>
            )}

            {/* Form */}
            <form className="space-y-4.5" onSubmit={handleSubmit(onSubmit)} noValidate>
              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Akun <span className="text-red-500">*</span>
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
                    className={`h-11 w-full rounded-xl border bg-slate-50/70 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed ${errors.email
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500 dark:focus:ring-red-900/30"
                        : "border-slate-200 focus:border-blue-600 focus:ring-blue-500/10 dark:border-slate-700/80 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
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
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kata Sandi <span className="text-red-500">*</span>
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
                    className={`h-11 w-full rounded-xl border bg-slate-50/70 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed ${errors.password
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10 dark:border-red-500 dark:focus:ring-red-900/30"
                        : "border-slate-200 focus:border-blue-600 focus:ring-blue-500/10 dark:border-slate-700/80 dark:focus:border-blue-500 dark:focus:ring-blue-900/30"
                      }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition focus:outline-none cursor-pointer"
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    <span className="p-1 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-700/50 transition">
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

              {/* Forgot Password */}
              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 hover:underline transition cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-200 active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses Masuk...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Portal</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Security Assurance Footer inside Card */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>Sesi aman terenkripsi & diawasi sistem CBT</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="w-full pt-6 pb-2 text-center text-xs text-slate-400">
          <p>© 2026 NCA CBT. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

