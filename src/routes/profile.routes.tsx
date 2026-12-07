import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage"));

export const userProfileRoutes: RouteObject[] = [
  {
    path: "profile",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <ProfilePage />
      </Suspense>
    ),
  },
];

export default userProfileRoutes;
