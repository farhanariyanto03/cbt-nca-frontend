import { lazy } from "react";
import type { RouteObject } from "react-router-dom";

const PayrollPage = lazy(
  () => import("@/features/administration/payroll/pages/PayrollPage")
);
const PayrollGeneratePage = lazy(
  () => import("@/features/administration/payroll/pages/PayrollGeneratePage")
);
const PayrollDetailPage = lazy(
  () => import("@/features/administration/payroll/pages/PayrollDetailPage")
);
const PayrollUpdatePage = lazy(
  () => import("@/features/administration/payroll/pages/PayrollUpdatePage")
);

export const payrollRoutes: RouteObject[] = [
  {
    path: "administrasi/payrolls",
    element: <PayrollPage />,
  },
  {
    path: "administrasi/payrolls/generate",
    element: <PayrollGeneratePage />,
  },
  {
    path: "administrasi/payrolls/:id",
    element: <PayrollDetailPage />,
  },
  {
    path: "administrasi/payrolls/:id/edit",
    element: <PayrollUpdatePage />,
  },
];

export default payrollRoutes;

