import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const ProfileListPage = lazy(() => import("@/features/master-data/profile/pages/ProfileListPage"));
const ProfileCreatePage = lazy(() => import("@/features/master-data/profile/pages/ProfileCreatePage"));
const ProfileEditPage = lazy(() => import("@/features/master-data/profile/pages/ProfileEditPage"));

export const profileRoutes: RouteObject[] = [
  {
    path: "master-data/profile",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ProfileListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/profiles",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <ProfileListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/profile/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProfileCreatePage />
      </Suspense>
    ),
  },
  {
    path: "master-data/profile/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProfileEditPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/profiles/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProfileCreatePage />
      </Suspense>
    ),
  },
  {
    path: "master-data/profiles/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProfileEditPage />
      </Suspense>
    ),
  },
];
