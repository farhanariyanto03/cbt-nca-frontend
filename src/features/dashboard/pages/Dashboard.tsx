import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";
import { getDashboardStats } from "../services/dashboard.service";
import { OwnerDashboardView } from "../components/OwnerDashboardView";
import { TentorDashboardView } from "../components/TentorDashboardView";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  RotateCw,
  Calendar,
  GraduationCap,
} from "lucide-react";

export default function DashboardPage() {
  usePageTitle("Dashboard");
  const user = useAuthStore((state) => state.user);

  // Determine user role
  const roleName = (
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name || user?.profile?.user_type || ""
  ).toLowerCase();

  const isAdmin =
    ["admin", "superadmin"].includes(roleName) ||
    user?.profile?.user_type === "admin";
  const isOwner =
    ["owner"].includes(roleName) ||
    user?.profile?.user_type === "owner";

  // Active perspective switcher
  const [activePerspective, setActivePerspective] = useState<"owner" | "tentor">(
    isAdmin || isOwner ? "owner" : "tentor"
  );

  const {
    data: statsData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: getDashboardStats,
    staleTime: 60 * 1000,
  });

  // Dynamic greeting based on current local time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const username =
    user?.username || user?.name || user?.email?.split("@")[0] || "Pengguna";
  const displayName = user?.profile?.name || user?.name || username;

  const formattedToday = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Top Header Bar & Action Controls */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isAdmin || isOwner
              ? "Dashboard operasional bimbingan belajar, keaktifan siswa, dan pelaksanaan ujian CBT bimbel Anda."
              : "Dashboard modul asuhan, antrean koreksi esai siswa, dan evaluasi hasil belajar."}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Calendar Date Badge */}
          <div className="hidden sm:flex h-9 items-center gap-2 px-3 rounded-lg border border-slate-200/80 bg-white text-xs font-medium text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formattedToday}</span>
          </div>

          {/* Refresh Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-9 gap-1.5 px-3 rounded-lg border-slate-200/80 bg-white text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400 cursor-pointer transition-colors"
          >
            <RotateCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin text-blue-600" : "text-slate-500"}`}
            />
            <span>Segarkan</span>
          </Button>
        </div>
      </div>

      {/* Dynamic Welcome Hero Banner */}
      <Card className="relative overflow-hidden border-none bg-linear-to-r from-blue-700 via-indigo-700 to-slate-900 shadow-md">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -mb-10 h-40 w-40 rounded-full bg-blue-400/20 blur-xl pointer-events-none" />
        <GraduationCap className="pointer-events-none absolute -right-8 -bottom-10 h-60 w-60 text-white/[0.06] -rotate-30 hidden sm:block" />

        <CardContent className="p-5 sm:p-6 md:p-8 relative z-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 max-w-2xl">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/20 text-white hover:bg-white/25 border-none backdrop-blur-xs font-semibold px-2.5 py-0.5">
                  CBT NCA v1
                </Badge>
              </div>

              {/* Greeting & Subtitle */}
              <div>
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl text-white">
                  {getGreeting()}, {displayName}!
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-blue-100/90 dark:text-slate-300">
                  {activePerspective === "owner"
                    ? "Pantau pertumbuhan peserta bimbingan belajar, kapasitas kelas, dan kelancaran pelaksanaan ujian CBT bimbel Anda secara terpadu."
                    : "Kelola modul materi bimbingan asuhan Anda, selesaikan antrean koreksi esai siswa, dan evaluasi capaian hasil belajar."}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin Perspective Switcher Toolbar */}
      {isAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-0.5">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 shadow-2xs gap-1 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActivePerspective("owner")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer shrink-0 ${
                activePerspective === "owner"
                  ? "bg-white text-blue-700 shadow-xs dark:bg-blue-600 dark:text-white font-semibold"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/50"
              }`}
            >
              <span>Dashboard Operasional</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePerspective("tentor")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer shrink-0 ${
                activePerspective === "tentor"
                  ? "bg-white text-blue-700 shadow-xs dark:bg-blue-600 dark:text-white font-semibold"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/50"
              }`}
            >
              <span>Pratinjau Tentor</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span>
              {activePerspective === "owner"
                ? "Mode Operasional: Mengelola bimbel & ujian CBT"
                : "Mode Simulasi: Tampilan ruang kerja tentor"}
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <div className="space-y-6">
          {/* Skeleton Top KPI */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3 mb-3"></div>
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
          {/* Skeleton Chart */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 animate-pulse">
              <CardContent className="h-80 p-6 flex items-center justify-center">
                <div className="text-slate-400 text-sm">Memuat data statistik...</div>
              </CardContent>
            </Card>
            <Card className="lg:col-span-5 animate-pulse">
              <CardContent className="h-80 p-6 flex items-center justify-center">
                <div className="text-slate-400 text-sm">Memuat peminatan program...</div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : isError ? (
        <Card className="border-red-200 bg-red-50/50 p-6 text-center dark:border-red-900 dark:bg-red-950/20">
          <div className="text-sm font-semibold text-red-600 dark:text-red-400">
            Gagal memuat data statistik dashboard.
          </div>
          <p className="text-xs text-red-500 mt-1">
            Pastikan koneksi internet stabil dan token sesi Anda masih valid.
          </p>
          <Button
            size="sm"
            onClick={() => refetch()}
            className="mt-3 text-xs bg-red-600 text-white hover:bg-red-700 cursor-pointer"
          >
            Coba Lagi
          </Button>
        </Card>
      ) : (
        <>
          {/* Render based on active perspective */}
          {activePerspective === "owner" && statsData?.owner ? (
            <OwnerDashboardView data={statsData.owner} />
          ) : activePerspective === "tentor" && statsData?.tentor ? (
            <TentorDashboardView data={statsData.tentor!} />
          ) : statsData?.owner ? (
            <OwnerDashboardView data={statsData.owner} />
          ) : statsData?.tentor ? (
            <TentorDashboardView data={statsData.tentor!} />
          ) : (
            <div className="text-center py-10 text-slate-500 text-sm">
              Data dashboard tidak tersedia untuk peran akun Anda.
            </div>
          )}
        </>
      )}
    </div>
  );
}
