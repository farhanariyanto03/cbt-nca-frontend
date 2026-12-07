import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const CashFlowPage = lazy(
  () => import("@/features/administration/cash-flow/pages/CashFlowPage")
);
const CashFlowAccountLedgerPage = lazy(
  () => import("@/features/administration/cash-flow/pages/CashFlowAccountLedgerPage")
);
const CashFlowCreatePage = lazy(
  () => import("@/features/administration/cash-flow/pages/CashFlowCreatePage")
);
const CashFlowUpdatePage = lazy(
  () => import("@/features/administration/cash-flow/pages/CashFlowUpdatePage")
);

export const cashFlowRoutes: RouteObject[] = [
  // Tampilan Awal: Semua Akun Rekening Bank & Kas Tunai
  {
    path: "administrasi/cash-flow",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowPage />
      </Suspense>
    ),
  },

  // Detail Mutasi per Akun Rekening yang Dipilih (atau 'all' / 'cash')
  {
    path: "administrasi/cash-flow/account/:accountId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowAccountLedgerPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows/account/:accountId",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowAccountLedgerPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flow/all",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowAccountLedgerPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows/all",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <CashFlowAccountLedgerPage />
      </Suspense>
    ),
  },

  // Catat Transaksi Baru
  {
    path: "administrasi/cash-flow/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowCreatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowCreatePage />
      </Suspense>
    ),
  },

  // Edit Transaksi Kas
  {
    path: "administrasi/cash-flow/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flow/edit/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/cash-flows/edit/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <CashFlowUpdatePage />
      </Suspense>
    ),
  },
];

export default cashFlowRoutes;
