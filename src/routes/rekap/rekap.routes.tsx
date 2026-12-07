import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";

// Level 1: Programs
const RekapExamListPage = lazy(
  () => import("@/features/rekap/exam/pages/RekapExamListPage")
);

// Level 2: Moduls per Program
const RekapExamModulPage = lazy(
  () => import("@/features/rekap/exam/pages/RekapExamModulPage")
);

// Level 3: Exams per Modul
const RekapExamByModulPage = lazy(
  () => import("@/features/rekap/exam/pages/RekapExamByModulPage")
);

// Level 4: Exam Results per Student
const RekapExamResultsPage = lazy(
  () => import("@/features/rekap/exam/pages/RekapExamResultsPage")
);

// Rekap Latihan Soal (4-Level Drill Down: Program -> Modul -> Siswa -> Riwayat Siswa)
const RekapPracticeListPage = lazy(
  () => import("@/features/rekap/practice/pages/RekapPracticeListPage")
);
const RekapPracticeModulPage = lazy(
  () => import("@/features/rekap/practice/pages/RekapPracticeModulPage")
);
const RekapPracticeStudentsPage = lazy(
  () => import("@/features/rekap/practice/pages/RekapPracticeStudentsPage")
);
const RekapPracticeStudentHistoryPage = lazy(
  () => import("@/features/rekap/practice/pages/RekapPracticeStudentHistoryPage")
);

export const rekapRoutes: RouteObject[] = [
  // Level 1: All Programs for Rekap
  {
    path: "rekap/exam",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapExamListPage />
      </Suspense>
    ),
  },
  // Level 2: Moduls of a Program
  {
    path: "rekap/exam/program/:programId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapExamModulPage />
      </Suspense>
    ),
  },
  // Level 3: Exams of a Modul (Read-only, Published only)
  {
    path: "rekap/exam/program/:programId/modul/:modulId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapExamByModulPage />
      </Suspense>
    ),
  },
  // Level 4: Exam Results per Student (List of students & answers modal)
  {
    path: "rekap/exam/program/:programId/modul/:modulId/results/:examId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapExamResultsPage />
      </Suspense>
    ),
  },
  // Rekap Latihan Soal - Level 1: Programs
  {
    path: "rekap/practice",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapPracticeListPage />
      </Suspense>
    ),
  },
  // Rekap Latihan Soal - Level 2: Moduls per Program
  {
    path: "rekap/practice/program/:programId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapPracticeModulPage />
      </Suspense>
    ),
  },
  // Rekap Latihan Soal - Level 3: Students per Modul
  {
    path: "rekap/practice/program/:programId/modul/:modulId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapPracticeStudentsPage />
      </Suspense>
    ),
  },
  // Rekap Latihan Soal - Level 4: Practice Sessions per Student
  {
    path: "rekap/practice/program/:programId/modul/:modulId/student/:profileId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RekapPracticeStudentHistoryPage />
      </Suspense>
    ),
  },
];

export default rekapRoutes;
