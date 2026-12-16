import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../services/testimonial.service";
import type {
  CreateTestimonialPayload,
  UpdateTestimonialPayload,
  TestimonialQueryParams,
} from "../types/testimonial.type";

export const TESTIMONIAL_QUERY_KEY = ["testimonials"];

export function useTestimonials(params?: TestimonialQueryParams) {
  return useQuery({
    queryKey: [...TESTIMONIAL_QUERY_KEY, params],
    queryFn: () => getAllTestimonials(params),
  });
}

export function useTestimonial(id: string | undefined | null) {
  return useQuery({
    queryKey: [...TESTIMONIAL_QUERY_KEY, id],
    queryFn: () => (id ? getTestimonialById(id) : Promise.reject("ID required")),
    enabled: !!id,
  });
}

export function useCreateTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTestimonialPayload) => createTestimonial(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY });
    },
  });
}

export function useUpdateTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTestimonialPayload }) =>
      updateTestimonial(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY });
    },
  });
}

export function useDeleteTestimonial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTestimonial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TESTIMONIAL_QUERY_KEY });
    },
  });
}
