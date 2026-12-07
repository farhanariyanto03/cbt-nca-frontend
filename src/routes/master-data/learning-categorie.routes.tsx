import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const LearningCategorieListPage = lazy(() => import("@/features/master-data/learning-categorie/pages/LearningCategorieListPage"));
const LearningCategorieFormPage = lazy(() => import("@/features/master-data/learning-categorie/pages/LearningCategorieFormPage"));

const learningProgramRoutes: RouteObject[] = [
  {
    path: "master-data/learning-categori",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <LearningCategorieListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/learning-categories",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <LearningCategorieListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/learning-categori/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <LearningCategorieFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/learning-categori/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <LearningCategorieFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/learning-categories/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <LearningCategorieFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/learning-categories/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <LearningCategorieFormPage />
      </Suspense>
    ),
  },
];

export default learningProgramRoutes;