import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";
import { getDashboardStats } from "../services/dashboard.service";
import { OwnerDashboardView } from "../components/OwnerDashboardView";
import { TentorDashboardView } from "../components/TentorDashboardView";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ButtonRefresh } from "@/components/ui/button-refresh";
import { Badge } from "@/components/ui/badge";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxCollection,
} from "@/components/ui/combobox";
import { GraduationCap } from "lucide-react";

type YearOption = {
  value: number;
  label: string;
};

export default function DashboardPage() {
  usePageTitle("Dashboard");
  const user = useAuthStore((state) => state.user);

  // Determine user role
  const roleName = (
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name || user?.profile?.user_type || ""
  ).toLowerCase();

  const isOwner =
    roleName === "owner" || user?.profile?.user_type === "owner";

  // Active perspective switcher
  const [activePerspective, setActivePerspective] = useState<"owner" | "tentor">(
    isOwner ? "owner" : "tentor"
  );

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  const yearOptions: YearOption[] = useMemo(
    () =>
      [0, 1, 2, 3].map((offset) => {
        const y = currentYear - offset;
        return {
          value: y,
          label: offset === 0 ? `${y} (Sekarang)` : `Tahun ${y}`,
        };
      }),
    [currentYear]
  );

  const selectedYearOption = useMemo(
    () => yearOptions.find((opt) => opt.value === selectedYear) ?? yearOptions[0],
    [yearOptions, selectedYear]
  );

  const {
    data: statsData,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["dashboard", "stats", selectedYear],
    queryFn: () => getDashboardStats(selectedYear),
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

  return (
    <div className="space-y-6">
      {/* Top Header Bar & Action Controls */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isOwner
              ? "Dashboard operasional bimbingan belajar, keaktifan siswa, dan pelaksanaan ujian CBT bimbel Anda."
              : "Dashboard modul asuhan, antrean koreksi esai siswa, dan evaluasi hasil belajar."}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex w-full md:w-auto items-center justify-end gap-2 sm:gap-2.5 shrink-0">
          {/* Year Filter (Owner Dashboard) */}
          {isOwner && activePerspective === "owner" && (
            <div className="flex-1 sm:flex-none sm:w-44">
              <Combobox
                items={yearOptions}
                value={selectedYearOption}
                onValueChange={(item: YearOption | null) => {
                  if (item) {
                    setSelectedYear(item.value);
                  }
                }}
                itemToStringLabel={(item) => item?.label ?? ""}
                itemToStringValue={(item) => String(item?.value ?? "")}
              >
                <ComboboxInput
                  placeholder="Pilih tahun..."
                  showTrigger
                  className="h-9 text-xs rounded-lg border-slate-200/80 shadow-2xs dark:border-slate-800"
                />
                <ComboboxContent>
                  <ComboboxList>
                    <ComboboxEmpty>Tahun tidak ditemukan</ComboboxEmpty>
                    <ComboboxCollection>
                      {(item: YearOption) => (
                        <ComboboxItem key={item.value} value={item}>
                          {item.label}
                        </ComboboxItem>
                      )}
                    </ComboboxCollection>
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
          )}

          {/* Refresh Button */}
          <ButtonRefresh
            onRefresh={() => refetch()}
            isRefreshing={isFetching}
          />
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

      {/* Owner Perspective Switcher Toolbar */}
      {isOwner && (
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
            <OwnerDashboardView data={statsData.owner} selectedYear={selectedYear} />
          ) : activePerspective === "tentor" && statsData?.tentor ? (
            <TentorDashboardView data={statsData.tentor!} />
          ) : statsData?.owner ? (
            <OwnerDashboardView data={statsData.owner} selectedYear={selectedYear} />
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
