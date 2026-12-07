import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const UserListPage = lazy(() => import("@/features/master-data/user/pages/UserListPage"));
const UserFormPage = lazy(() => import("@/features/master-data/user/pages/UserFormPage"));

export const userRoutes: RouteObject[] = [
  {
    path: "master-data/user",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <UserListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/users",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <UserListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/user/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <UserFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/user/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <UserFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/users/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <UserFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/users/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <UserFormPage />
      </Suspense>
    ),
  },
];
