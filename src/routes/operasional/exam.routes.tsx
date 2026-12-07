import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

// Program Cards
const ExamListPage = lazy(
  () => import("@/features/operasional/exam/pages/ExamListPage")
);

// Modul Cards (per program)
const ExamModulPage = lazy(
  () => import("@/features/operasional/exam/pages/ExamModulPage")
);

// Exam Table (per modul)
const ExamByModulPage = lazy(
  () => import("@/features/operasional/exam/pages/ExamByModulPage")
);

// Create / Update
const ExamCreatePage = lazy(
  () => import("@/features/operasional/exam/pages/ExamCreatePage")
);

const ExamUpdatePage = lazy(
  () => import("@/features/operasional/exam/pages/ExamUpdatePage")
);

// Exam Questions (Ambil Bank Soal)
const ExamQuestionPage = lazy(
  () => import("@/features/operasional/exam-question/pages/ExamQuestionPage")
);

// Exam Students (Ketersediaan & Akses Siswa)
const ExamStudentPage = lazy(
  () => import("@/features/operasional/exam-student/pages/ExamStudentPage")
);

// Exam Detail (Lihat Detail Soal Ujian)
const ExamDetailPage = lazy(
  () => import("@/features/operasional/exam/pages/ExamDetailPage")
);

export const examRoutes: RouteObject[] = [
  // Level 1: All Programs
  {
    path: "operasional/exam",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamListPage />
      </Suspense>
    ),
  },
  // Level 2: Moduls of a Program
  {
    path: "operasional/exam/program/:programId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamModulPage />
      </Suspense>
    ),
  },
  // Exams of a Modul
  {
    path: "operasional/exam/program/:programId/modul/:modulId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamByModulPage />
      </Suspense>
    ),
  },
  // Create Exam under Program & Modul
  {
    path: "operasional/exam/program/:programId/modul/:modulId/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ExamCreatePage />
      </Suspense>
    ),
  },
  // Update Exam under Program & Modul
  {
    path: "operasional/exam/program/:programId/modul/:modulId/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ExamUpdatePage />
      </Suspense>
    ),
  },
  // Generic Create Exam (Fallback)
  {
    path: "operasional/exam/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ExamCreatePage />
      </Suspense>
    ),
  },
  // Generic Update Exam (Fallback)
  {
    path: "operasional/exam/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ExamUpdatePage />
      </Suspense>
    ),
  },
  // Generic Exam Detail by ID (Fallback)
  {
    path: "operasional/exam/:id",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamDetailPage />
      </Suspense>
    ),
  },
  // Exam Questions / Ambil Bank Soal
  {
    path: "operasional/exam/program/:programId/modul/:modulId/question/:examId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamQuestionPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/exam/program/:programId/modul/:modulId/question",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamQuestionPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/exam/:examId/question",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamQuestionPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/exam/:examId/question-bank",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamQuestionPage />
      </Suspense>
    ),
  },
  // Exam Students / Ketersediaan & Akses Siswa
  {
    path: "operasional/exam/program/:programId/modul/:modulId/student/:examId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamStudentPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/exam/program/:programId/modul/:modulId/students/:examId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamStudentPage />
      </Suspense>
    ),
  },
  // Exam Detail (Lihat Detail Soal Ujian)
  {
    path: "operasional/exam/program/:programId/modul/:modulId/detail/:examId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ExamDetailPage />
      </Suspense>
    ),
  },
];

export default examRoutes;
