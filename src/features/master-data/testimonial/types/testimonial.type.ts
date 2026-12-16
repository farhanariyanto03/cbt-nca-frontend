import type { PaginatedMeta } from "@/types/paginate.type";

export type TestimonialStatus = "active" | "inactive";

export interface Testimonial {
  id: string;
  name: string;
  role_label: string | null;
  rating: number;
  content: string;
  avatar: string | null;
  status: TestimonialStatus;
  created_at?: string;
  updated_at?: string;
}

export interface TestimonialApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginatedMeta;
}

export interface CreateTestimonialPayload {
  name: string;
  role_label?: string | null;
  rating: number;
  content: string;
  avatar?: string | null;
  status?: TestimonialStatus;
}

export type UpdateTestimonialPayload = Partial<CreateTestimonialPayload>;

export type TestimonialQueryParams = {
  page?: number;
  per_page?: number;
  all?: boolean;
  search?: string;
  status?: TestimonialStatus;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
