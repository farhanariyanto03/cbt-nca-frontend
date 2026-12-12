import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import NotFound from "@/features/NotFound";

const ParentDashboardPage = lazy(
  () => import("@/features/parent/pages/ParentDashboardPage")
);

const ParentPracticeRecapPage = lazy(
  () => import("@/features/parent/pages/ParentPracticeRecapPage")
);

const ParentInvoicePage = lazy(
  () => import("@/features/parent/pages/ParentInvoicePage")
);

const StudentInvoiceDetailPage = lazy(
  () => import("@/features/student/pages/StudentInvoiceDetailPage")
);

const ProfilePage = lazy(
  () => import("@/features/profile/pages/ProfilePage")
);

const LoadingFallback = () => (
  <div className="flex h-64 items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      <span className="text-xs text-slate-400 font-medium">Memuat data...</span>
    </div>
  </div>
);

export const parentRoutes: RouteObject[] = [
  {
    index: true,
    element: <Navigate to="dashboard" replace />,
  },
  {
    path: "dashboard",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ParentDashboardPage />
      </Suspense>
    ),
  },
  {
    path: "practices",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ParentPracticeRecapPage />
      </Suspense>
    ),
  },
  {
    path: "invoices",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ParentInvoicePage />
      </Suspense>
    ),
  },
  {
    path: "invoices/detail/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage backUrl="/parent/invoices" />
      </Suspense>
    ),
  },
  {
    path: "invoices/:id",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <StudentInvoiceDetailPage backUrl="/parent/invoices" />
      </Suspense>
    ),
  },
  {
    path: "profile",
    element: (
      <Suspense fallback={<LoadingFallback />}>
        <ProfilePage />
      </Suspense>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
