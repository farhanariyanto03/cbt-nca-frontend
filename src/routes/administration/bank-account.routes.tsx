import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const BankAccountListPage = lazy(
  () => import("@/features/administration/bank-account/pages/BankAccountPage")
);
const BankAccountCreatePage = lazy(
  () => import("@/features/administration/bank-account/pages/BankAccountCreatePage")
);
const BankAccountUpdatePage = lazy(
  () => import("@/features/administration/bank-account/pages/BankAccountUpdatePage")
);

export const bankAccountRoutes: RouteObject[] = [
  {
    path: "administrasi/bank-account",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <BankAccountListPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-accounts",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <BankAccountListPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-account/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BankAccountCreatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-account/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BankAccountUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-account/edit/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BankAccountUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-accounts/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BankAccountCreatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/bank-accounts/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <BankAccountUpdatePage />
      </Suspense>
    ),
  },
];

export default bankAccountRoutes;