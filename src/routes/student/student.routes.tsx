import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import NotFound from "@/features/NotFound";

// Lazy-loaded Student Pages
const StudentDashboardPage = lazy(
  () => import("@/features/student/pages/StudentDashboardPage")
);

const StudentModulExamListPage = lazy(
  () => import("@/features/student/pages/StudentModulExamListPage")
);

const StudentExamDetailPage = lazy(
  () => import("@/features/student/pages/StudentExamDetailPage")
);

const StudentExamRoomPage = lazy(
  () => import("@/features/student/pages/StudentExamRoomPage")
);

const StudentExamDiscussionPage = lazy(
  () => import("@/features/student/pages/StudentExamDiscussionPage")
);

const ProfilePage = lazy(
  () => import("@/features/profile/pages/ProfilePage")
);

const StudentPracticeListPage = lazy(
  () => import("@/features/student/pages/StudentPracticeListPage")
);

const StudentPracticeRoomPage = lazy(
  () => import("@/features/student/pages/StudentPracticeRoomPage")
);

const StudentInvoicePage = lazy(
  () => import("@/features/student/pages/StudentInvoicePage")
);

const StudentInvoiceDetailPage = lazy(
  () => import("@/features/student/pages/StudentInvoiceDetailPage")
);

const LoadingFallback = () => (
  <div className="flex h-64 items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      <span className="text-xs text-slate-400 font-medium">Memuat data...</span>
    </div>
  </div>
);

export const studentRoutes: RouteObject[] = [
  {
    index: true,
    element: <Navigate to="dashboard" replace />,
  },
  // Step 1: Daftar Modul yang Diampu (Dashboard)
  {
    path: "dashboard",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentDashboardPage />
      </Suspense>
    ),
  },
  // Step 2: List Ujian di dalam Modul Terpilih
  {
    path: "modul/:modulId",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentModulExamListPage />
      </Suspense>
    ),
  },
  // Step 3: Detail Ujian Mandiri
  {
    path: "modul/:modulId/exam/:examId",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentExamDetailPage />
      </Suspense>
    ),
  },
  // Step 3b: Pembahasan Ujian Siswa
  {
    path: "modul/:modulId/exam/:examId/discussion",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentExamDiscussionPage />
      </Suspense>
    ),
  },
  {
    path: "exam/:examId/discussion",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentExamDiscussionPage />
      </Suspense>
    ),
  },
  // Step 4: Ruang Ujian CBT Siswa (Room Pengerjaan)
  {
    path: "exam/:examId/room",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentExamRoomPage />
      </Suspense>
    ),
  },
  // Halaman Profil Siswa
  {
    path: "profile",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ProfilePage />
      </Suspense>
    ),
  },
  // Fitur Latihan Soal Interaktif
  {
    path: "practices",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentPracticeListPage />
      </Suspense>
    ),
  },
  {
    path: "practices/:practiceId",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentPracticeRoomPage />
      </Suspense>
    ),
  },
  // Halaman Tagihan Siswa
  {
    path: "invoices",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoicePage />
      </Suspense>
    ),
  },
  {
    path: "invoices/detail/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "invoices/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "invoice",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoicePage />
      </Suspense>
    ),
  },
  {
    path: "invoice/detail/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "invoice/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
