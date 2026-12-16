import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const AchievementListPage = lazy(() => import("@/features/master-data/achievement/pages/AchievementListPage"));
const AchievementFormPage = lazy(() => import("@/features/master-data/achievement/pages/AchievementFormPage"));

const achievementRoutes: RouteObject[] = [
  {
    path: "master-data/achievements",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <AchievementListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/achievements/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <AchievementFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/achievements/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <AchievementFormPage />
      </Suspense>
    ),
  },
];

export default achievementRoutes;
