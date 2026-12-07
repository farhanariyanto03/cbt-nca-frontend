import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const ProgramListPage = lazy(() => import("@/features/master-data/programs/pages/ProgramListPage"));
const ProgramFormPage = lazy(() => import("@/features/master-data/programs/pages/ProgramFormPage"));

export const programRoutes: RouteObject[] = [
  {
    path: "master-data/program",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ProgramListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/programs",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ProgramListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/program/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProgramFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/program/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProgramFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/programs/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProgramFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/programs/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProgramFormPage />
      </Suspense>
    ),
  },
];

export default programRoutes;
