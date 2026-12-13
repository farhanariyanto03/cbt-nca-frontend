import { createBrowserRouter, Navigate } from "react-router-dom";
import DashboardLayout from "@/layouts/DashboardLayout";
import AuthLayout from "@/layouts/AuthLayout";
import StudentLayout from "@/layouts/StudentLayout";
import ParentLayout from "@/layouts/ParentLayout";
import LoginPage from "@/features/auth/pages/LoginPage";
import NotFound from "@/features/NotFound";
import NotAuthorized from "@/features/NotAuthorized";

import { dashboardRoutes } from "./dashboard.routes";
import { masterDataRoutes } from "./master-data/master-data.routes";
import { operasionalRoutes } from "./operasional/operasional.routes";
import { rekapRoutes } from "./rekap/rekap.routes";
import { studentRoutes } from "./student/student.routes";
import { parentRoutes } from "./parent/parent.routes";
import { userProfileRoutes } from "./profile.routes";
import { administrationRoutes } from "./administration/administration.routes";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: <LoginPage />,
      },
    ],
  },
  // Admin / Staff layout (dengan sidebar)
  {
    path: "/",
    element: <DashboardLayout />,
    children: [
      {
        path: "",
        element: <Navigate to="dashboard" replace />,
      },
      ...dashboardRoutes,
      ...userProfileRoutes,
      ...administrationRoutes,
      ...masterDataRoutes,
      ...operasionalRoutes,
      ...rekapRoutes,
      {
        path: "403",
        element: <NotAuthorized />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
  // Student layout (tanpa sidebar)
  {
    path: "/student",
    element: <StudentLayout />,
    children: studentRoutes,
  },
  // Parent layout (tanpa sidebar)
  {
    path: "/parent",
    element: <ParentLayout />,
    children: parentRoutes,
  },
  {
    path: "/403",
    element: <NotAuthorized />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
