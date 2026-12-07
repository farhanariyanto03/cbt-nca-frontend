import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const RoleListPage = lazy(() => import("@/features/master-data/role/pages/RoleListPage"));
const RoleFormPage = lazy(() => import("@/features/master-data/role/pages/RoleFormPage"));

export const roleRoutes: RouteObject[] = [
  {
    path: "master-data/role",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RoleListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/roles",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <RoleListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/role/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <RoleFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/role/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <RoleFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/roles/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <RoleFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/roles/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <RoleFormPage />
      </Suspense>
    ),
  },
];
