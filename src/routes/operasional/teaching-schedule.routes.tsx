import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const TeachingSchedulePage = lazy(
  () =>
    import(
      "@/features/operasional/teaching-schedule/pages/TeachingSchedulePage"
    )
);

const TeachingScheduleCreatePage = lazy(
  () =>
    import(
      "@/features/operasional/teaching-schedule/pages/TeachingScheduleCreatePage"
    )
);

const TeachingScheduleUpdatePage = lazy(
  () =>
    import(
      "@/features/operasional/teaching-schedule/pages/TeachingScheduleUpdatePage"
    )
);

const TeachingScheduleDetailPage = lazy(
  () =>
    import(
      "@/features/operasional/teaching-schedule/pages/TeachingScheduleDetailPage"
    )
);

export const teachingScheduleRoutes: RouteObject[] = [
  // List Teaching Schedules
  {
    path: "operasional/schedule",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <TeachingSchedulePage />
      </Suspense>
    ),
  },
  // Create Teaching Schedule
  {
    path: "operasional/schedule/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleCreatePage />
      </Suspense>
    ),
  },
  // Update Teaching Schedule
  {
    path: "operasional/schedule/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleUpdatePage />
      </Suspense>
    ),
  },
  // Detail Teaching Schedule
  {
    path: "operasional/schedule/detail/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleDetailPage />
      </Suspense>
    ),
  },

  // Aliases for /operasional/teaching-schedule
  {
    path: "operasional/teaching-schedule",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <TeachingSchedulePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/teaching-schedule/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleCreatePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/teaching-schedule/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/teaching-schedule/detail/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleDetailPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/teaching-schedules",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <TeachingSchedulePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/teaching-schedules/detail/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TeachingScheduleDetailPage />
      </Suspense>
    ),
  },
];

export default teachingScheduleRoutes;
