import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const ModulListPage = lazy(() => import("@/features/master-data/modul/pages/ModulListPage"));
const ModulFormPage = lazy(() => import("@/features/master-data/modul/pages/ModulFormPage"));

export const modulRoutes: RouteObject[] = [
  {
    path: "master-data/modul",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ModulListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/moduls",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ModulListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/modul/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ModulFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/modul/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ModulFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/moduls/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ModulFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/moduls/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ModulFormPage />
      </Suspense>
    ),
  },
];

export default modulRoutes;
