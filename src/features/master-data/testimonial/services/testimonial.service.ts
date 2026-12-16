import { api } from "@/lib/axios";
import type {
  Testimonial,
  TestimonialApiResponse,
  CreateTestimonialPayload,
  UpdateTestimonialPayload,
  TestimonialQueryParams,
} from "../types/testimonial.type";

// GET ALL TESTIMONIALS
export const getAllTestimonials = async (
  params?: TestimonialQueryParams
): Promise<TestimonialApiResponse<Testimonial[]>> => {
  const response = await api.get("/testimonials", { params });
  return response.data;
};

// GET TESTIMONIAL BY ID
export const getTestimonialById = async (
  id: string
): Promise<TestimonialApiResponse<Testimonial>> => {
  const response = await api.get(`/testimonials/${id}`);
  return response.data;
};

// CREATE TESTIMONIAL
export const createTestimonial = async (
  data: CreateTestimonialPayload
): Promise<TestimonialApiResponse<Testimonial>> => {
  const response = await api.post("/testimonials", data);
  return response.data;
};

// UPDATE TESTIMONIAL
export const updateTestimonial = async (
  id: string,
  data: UpdateTestimonialPayload
): Promise<TestimonialApiResponse<Testimonial>> => {
  const response = await api.put(`/testimonials/${id}`, data);
  return response.data;
};

// DELETE TESTIMONIAL
export const deleteTestimonial = async (
  id: string
): Promise<TestimonialApiResponse<null>> => {
  const response = await api.delete(`/testimonials/${id}`);
  return response.data;
};
