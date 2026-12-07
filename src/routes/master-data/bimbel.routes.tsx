import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const BimbelListPage = lazy(() => import("@/features/master-data/bimbel/pages/BimbelListPage"));
const BimbelFormPage = lazy(() => import("@/features/master-data/bimbel/pages/BimbelFormPage"));

export const bimbelRoutes: RouteObject[] = [
  {
    path: "master-data/bimbel",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <BimbelListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/bimbel/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BimbelFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/bimbel/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BimbelFormPage />
      </Suspense>
    ),
  },
];

export default bimbelRoutes;
