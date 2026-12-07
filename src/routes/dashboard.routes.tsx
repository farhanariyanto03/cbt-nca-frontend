import type { RouteObject } from "react-router-dom";
import DashboardPage from "@/features/dashboard/pages/Dashboard";

export const dashboardRoutes: RouteObject[] = [
  {
    path: "dashboard",
    element: <DashboardPage />,
  },
];
