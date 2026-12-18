import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BookOpen,
  Layers,
  User,
  CheckCircle2,
  Mail,
  Phone,
  BadgeCheck,
  CalendarClock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { useDebounce } from "@/hooks/useDebounce";
import { useModuls } from "@/features/master-data/modul/hooks/useModuls";
import { useExams } from "@/features/operasional/exam/hooks/useExams";
import { useInvoices } from "@/features/administration/invoice/hooks/useInvoices";
import { mapExamToStudentExam } from "../utils/examAdapter";
import { StudentModulCard } from "../components/modul/StudentModulCard";
import { StudentTimelineView } from "../components/timeline/StudentTimelineView";
import { StudentDashboardSidebar } from "../components/dashboard/StudentDashboardSidebar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { Exam } from "@/features/operasional/exam/types/exam.type";
import type { Invoice } from "@/features/administration/invoice/types/invoice.types";
import type { StudentExam } from "../types/student.types";

export function StudentDashboardPage() {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [modulPage, setModulPage] = useState(1);
  const MODULS_PER_PAGE = 4;

  const displayName = (
    user?.profile?.name ||
    "Siswa"
  ).toUpperCase();
  const email = user?.email || "-";
  const phone = user?.profile?.phone || "-";
  const roleLabel =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name || "Student";

  // Fetch moduls from master-data API with server-side pagination
  const { data: modulsResponse, isLoading: isLoadingModuls } = useModuls({
    page: modulPage,
    per_page: MODULS_PER_PAGE,
    search: debouncedSearch || undefined,
  });
  const moduls = (modulsResponse?.data ?? []) as Modul[];
  const modulMeta = modulsResponse?.meta;
  const totalModulPages = Math.max(1, modulMeta?.last_page ?? 1);
  const totalModuls = modulMeta?.total ?? moduls.length;
  const safeModulPage = Math.min(modulPage, totalModulPages);

  // Fetch real exams from API
  const { data: examsResponse } = useExams({
    all: true,
    status: "published",
  });

  // Fetch student invoices
  const { data: invoicesResponse } = useInvoices({
    per_page: 20,
  });

  const invoices = useMemo(() => {
    if (invoicesResponse?.data && Array.isArray(invoicesResponse.data)) {
      return invoicesResponse.data as Invoice[];
    }
    return [];
  }, [invoicesResponse]);

  const exams = useMemo(() => {
    if (examsResponse?.data && Array.isArray(examsResponse.data)) {
      return (examsResponse.data as Exam[]).map((ex: Exam) => mapExamToStudentExam(ex));
    }
    return [];
  }, [examsResponse]);

  // Calculate active/pending exams for timeline tab indicator
  const pendingTasksCount = useMemo(() => {
    return exams.filter(
      (e: StudentExam) => e.status !== "completed" && e.status !== "expired"
    ).length;
  }, [exams]);

  return (
    <div className="w-full space-y-6">
      {/*  Student Profile Banner Card  */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Banner Top Header */}
        <div className="relative h-28 sm:h-36 w-full bg-slate-900 dark:bg-[#0b0f19] overflow-hidden">
          {/* Subtle Geometric Pattern Overlay */}
          <div className="absolute inset-0 opacity-15 dark:opacity-25 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="absolute -left-12 -top-12 h-44 w-44 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -right-12 -bottom-12 h-44 w-44 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
        </div>

        {/* Profile Content Body */}
        <div className="relative px-6 pb-6 pt-0">
          {/* Overlapping Avatar */}
          <div className="relative -mt-12 sm:-mt-16 flex justify-center">
            <div className="relative">
              <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-4 border-white bg-slate-100 text-slate-600 shadow-md dark:border-slate-900 dark:bg-slate-800 dark:text-slate-200 overflow-hidden">
                <User className="h-12 w-12 sm:h-14 sm:w-14" />
              </div>
              {/* Online Green Status Badge */}
              <span
                className="absolute bottom-1 right-1 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900"
                title="Siswa Aktif"
              />
            </div>
          </div>

          {/* Student Name with Verification Badge */}
          <div className="mt-3 text-center">
            <div className="inline-flex items-center justify-center gap-1.5">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 uppercase">
                {displayName}
              </h1>
              <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500 dark:text-blue-400 shrink-0" />
            </div>

            {/* Metadata Info Chips Row */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>{email}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>{phone}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {roleLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/*  Main Navigation Tabs (Modul & Timeline) using Tabs UI Component  */}
      <Tabs defaultValue="modul" className="w-full space-y-6">
        <div className="w-full border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <TabsList className="grid grid-cols-2 gap-1.5 sm:gap-2 h-auto p-1 sm:p-1.5 rounded-lg bg-slate-100/90 dark:bg-slate-800/80 w-full">
            <TabsTrigger
              value="modul"
              className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg py-2 sm:py-2.5 px-2 sm:px-4 text-[11px] sm:text-sm font-bold transition-all cursor-pointer min-w-0"
            >
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="truncate">Modul Mata Pelajaran</span>
              <span className="rounded-md px-1.5 py-0.2 text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 shrink-0">
                {isLoadingModuls ? "..." : moduls.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="timeline"
              className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg py-2 sm:py-2.5 px-2 sm:px-4 text-[11px] sm:text-sm font-bold transition-all cursor-pointer min-w-0"
            >
              <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="truncate">Timeline</span>
              {pendingTasksCount > 0 && (
                <span className="rounded-md bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white shadow-2xs shrink-0">
                  {pendingTasksCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Modul Content */}
        <TabsContent value="modul" className="m-0 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Left Area: Modul Cards */}
            <div className="lg:col-span-8 space-y-5">
              {/* Practice Questions Feature Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 p-5 sm:p-6 text-white shadow-md dark:border-blue-900/40">
                <div className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-black tracking-tight text-white">
                      Asah Kemampuan dengan Koreksi Instan
                    </h3>
                    <p className="text-xs text-blue-100/90 max-w-md">
                      Kerjakan ribuan butir latihan soal secara mandiri, langsung dapatkan koreksi otomatis, dan pelajari pembahasan lengkapnya.
                    </p>
                  </div>
                  <Link
                    to="/student/practices"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-blue-700 shadow-md transition hover:bg-blue-50 active:scale-95 shrink-0"
                  >
                    <span>Mulai Latihan</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Section Header + Search */}
              <div className="flex flex-col py-1 sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {/* <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" /> */}
                    Modul Mata Pelajaran
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih salah satu modul di bawah untuk melihat daftar ujian di dalamnya.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-96">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari modul atau pengampu..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setModulPage(1);
                    }}
                    className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-blue-900/30"
                  />
                </div>
              </div>

              {/* Modul Grid / Loading Skeletons */}
              {isLoadingModuls ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-48 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs animate-pulse dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <div className="h-5 w-20 bg-slate-100 dark:bg-slate-800 rounded-lg" />
                          <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded-md" />
                        </div>
                        <div className="h-6 w-3/4 bg-slate-100 dark:bg-slate-800 rounded-lg mb-2" />
                        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-md" />
                      </div>
                      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
                        <div className="h-4 w-16 bg-slate-100 dark:bg-slate-800 rounded-md" />
                        <div className="h-8 w-8 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : moduls.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {moduls.map((modul: Modul) => (
                      <StudentModulCard key={modul.id} modul={modul} />
                    ))}
                  </div>

                  {totalModulPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Menampilkan{" "}
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {(safeModulPage - 1) * MODULS_PER_PAGE + 1}–
                          {Math.min(safeModulPage * MODULS_PER_PAGE, totalModuls)}
                        </span>{" "}
                        dari{" "}
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {totalModuls}
                        </span>{" "}
                        modul
                      </p>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setModulPage((p) => Math.max(1, p - 1))}
                          disabled={safeModulPage <= 1}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                          aria-label="Halaman sebelumnya"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>

                        {Array.from({ length: totalModulPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setModulPage(page)}
                            className={`inline-flex h-8 min-w-8 items-center justify-center rounded-xl px-2.5 text-xs font-semibold transition cursor-pointer ${
                              page === safeModulPage
                                ? "bg-blue-600 text-white shadow-xs"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            }`}
                          >
                            {page}
                          </button>
                        ))}

                        <button
                          type="button"
                          onClick={() => setModulPage((p) => Math.min(totalModulPages, p + 1))}
                          disabled={safeModulPage >= totalModulPages}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                          aria-label="Halaman berikutnya"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    Tidak Ada Modul Ditemukan
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm">
                    {searchQuery
                      ? `Tidak ada modul yang cocok dengan pencarian "${searchQuery}".`
                      : "Belum ada modul yang tersedia saat ini."}
                  </p>
                </div>
              )}
            </div>

            {/* Right Sidebar Area: Calendar & Upcoming Deadlines */}
            <div className="lg:col-span-4">
              <StudentDashboardSidebar exams={exams} invoices={invoices} />
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Timeline Content */}
        <TabsContent value="timeline" className="m-0 focus-visible:outline-none">
          <StudentTimelineView exams={exams} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default StudentDashboardPage;

