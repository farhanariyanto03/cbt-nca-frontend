import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { FormSkeleton } from "@/components/ui/form-skeleton";

const TestimonialListPage = lazy(() => import("@/features/master-data/testimonial/pages/TestimonialListPage"));
const TestimonialFormPage = lazy(() => import("@/features/master-data/testimonial/pages/TestimonialFormPage"));

const testimonialRoutes: RouteObject[] = [
  {
    path: "master-data/testimonials",
    element: (
      <Suspense fallback={<TableSkeleton />}>
        <TestimonialListPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/testimonials/create",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TestimonialFormPage />
      </Suspense>
    ),
  },
  {
    path: "master-data/testimonials/update/:id",
    element: (
      <Suspense fallback={<FormSkeleton />}>
        <TestimonialFormPage />
      </Suspense>
    ),
  },
];

export default testimonialRoutes;
