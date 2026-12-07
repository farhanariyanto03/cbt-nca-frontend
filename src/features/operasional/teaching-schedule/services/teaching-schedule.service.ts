import { api } from "@/lib/axios";
import type {
  TeachingSchedule,
  TeachingScheduleStats,
  GroupedTeachingSchedule,
  TeachingScheduleApiResponse,
  TeachingScheduleQueryParams,
  CreateTeachingSchedulePayload,
  UpdateTeachingSchedulePayload,
} from "../types/teaching-schedule.types";

// GET ALL TEACHING SCHEDULES
export const getAllTeachingSchedules = async (
  params?: TeachingScheduleQueryParams
): Promise<TeachingScheduleApiResponse<TeachingSchedule[]>> => {
  const response = await api.get("/teaching-schedules", { params });
  return response.data;
};

// GET GROUPED TEACHING SCHEDULES (Master-Detail View)
export const getGroupedTeachingSchedules = async (
  params?: TeachingScheduleQueryParams
): Promise<TeachingScheduleApiResponse<GroupedTeachingSchedule[]>> => {
  const response = await api.get("/teaching-schedules", {
    params: { ...params, view: "grouped" },
  });
  return response.data;
};

// GET TEACHING SCHEDULE SUMMARY STATS
export const getTeachingScheduleStats = async (
  params?: Pick<TeachingScheduleQueryParams, "bimbel_id">
): Promise<TeachingScheduleApiResponse<TeachingScheduleStats>> => {
  const response = await api.get("/teaching-schedules/stats", { params });
  return response.data;
};

// GET TEACHING SCHEDULE BY ID
export const getTeachingScheduleById = async (
  id: string
): Promise<TeachingScheduleApiResponse<TeachingSchedule>> => {
  const response = await api.get(`/teaching-schedules/${id}`);
  return response.data;
};

// CREATE TEACHING SCHEDULE (Single or Collection)
export const createTeachingSchedule = async (
  payload: CreateTeachingSchedulePayload
): Promise<TeachingScheduleApiResponse<TeachingSchedule | TeachingSchedule[]>> => {
  const response = await api.post("/teaching-schedules", payload);
  return response.data;
};

// UPDATE TEACHING SCHEDULE
export const updateTeachingSchedule = async (
  id: string,
  payload: UpdateTeachingSchedulePayload
): Promise<TeachingScheduleApiResponse<TeachingSchedule>> => {
  const response = await api.put(`/teaching-schedules/${id}`, payload);
  return response.data;
};

// DELETE TEACHING SCHEDULE (Single or Entire upcoming group)
export const deleteTeachingSchedule = async (
  id: string,
  deleteGroup: boolean = false
): Promise<TeachingScheduleApiResponse<null>> => {
  const response = await api.delete(`/teaching-schedules/${id}`, {
    params: deleteGroup ? { delete_group: true } : undefined,
  });
  return response.data;
};
