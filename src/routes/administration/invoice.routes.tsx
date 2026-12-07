import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const InvoicePage = lazy(
  () => import("@/features/administration/invoice/pages/InvoicePage")
);
const InvoiceCreatePage = lazy(
  () => import("@/features/administration/invoice/pages/InvoiceCreatePage")
);
const InvoiceUpdatePage = lazy(
  () => import("@/features/administration/invoice/pages/InvoiceUpdatePage")
);
const InvoiceGeneratePage = lazy(
  () => import("@/features/administration/invoice/pages/InvoiceGeneratePage")
);
const InvoiceDetailPage = lazy(
  () => import("@/features/administration/invoice/pages/InvoiceDetailPage")
);

export const invoiceRoutes: RouteObject[] = [
  {
    path: "administrasi/invoices",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <InvoicePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <InvoicePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/generate",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceGeneratePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/generate",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceGeneratePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceCreatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceCreatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/detail/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/detail/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceDetailPage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoices/edit/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceUpdatePage />
      </Suspense>
    ),
  },
  {
    path: "administrasi/invoice/edit/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <InvoiceUpdatePage />
      </Suspense>
    ),
  },
];

export default invoiceRoutes;
