import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const QuestionBankListPage = lazy(
  () => import("@/features/operasional/question-bank/pages/QuestionBankListPage")
);

const QuestionBankDetailPage = lazy(
  () => import("@/features/operasional/question-bank/pages/QuestionBankDetailPage")
);

const QuestionCreatePage = lazy(
  () => import("@/features/operasional/question-bank/pages/QuestionCreatePage")
);

const QuestionUpdatePage = lazy(
  () => import("@/features/operasional/question-bank/pages/QuestionUpdatePage")
);

export const questionBankRoutes: RouteObject[] = [
  {
    path: "operasional/question-bank",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <QuestionBankListPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-banks",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <QuestionBankListPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-bank/:id",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <QuestionBankDetailPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-banks/:id",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <QuestionBankDetailPage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-bank/:id/question/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <QuestionCreatePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-banks/:id/question/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <QuestionCreatePage />
      </Suspense>
    ),
  },
  {
    path: "operasional/question-bank/:id/question/update/:questionId",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <QuestionUpdatePage />
      </Suspense>
    ),
  },
];

export default questionBankRoutes;
