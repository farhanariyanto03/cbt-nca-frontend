import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllTeachingSchedules,
  getGroupedTeachingSchedules,
  getTeachingScheduleStats,
  getTeachingScheduleById,
  createTeachingSchedule,
  updateTeachingSchedule,
  deleteTeachingSchedule,
} from "../services/teaching-schedule.service";
import type {
  TeachingScheduleQueryParams,
  CreateTeachingSchedulePayload,
  UpdateTeachingSchedulePayload,
} from "../types/teaching-schedule.types";

export const TEACHING_SCHEDULE_QUERY_KEY = ["teaching-schedules"];
export const TEACHING_SCHEDULE_STATS_QUERY_KEY = ["teaching-schedules", "stats"];
export const TEACHING_SCHEDULE_GROUPED_QUERY_KEY = ["teaching-schedules", "grouped"];

export function useTeachingSchedules(params?: TeachingScheduleQueryParams) {
  return useQuery({
    queryKey: [...TEACHING_SCHEDULE_QUERY_KEY, params],
    queryFn: () => getAllTeachingSchedules(params),
  });
}

export function useGroupedTeachingSchedules(params?: TeachingScheduleQueryParams) {
  return useQuery({
    queryKey: [...TEACHING_SCHEDULE_GROUPED_QUERY_KEY, params],
    queryFn: () => getGroupedTeachingSchedules(params),
  });
}

export function useTeachingScheduleStats(params?: Pick<TeachingScheduleQueryParams, "bimbel_id">) {
  return useQuery({
    queryKey: [...TEACHING_SCHEDULE_STATS_QUERY_KEY, params],
    queryFn: () => getTeachingScheduleStats(params),
  });
}

export function useTeachingScheduleById(id?: string | null) {
  return useQuery({
    queryKey: [...TEACHING_SCHEDULE_QUERY_KEY, id],
    queryFn: () => (id ? getTeachingScheduleById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export { useTeachingScheduleById as useTeachingSchedule };

export function useCreateTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeachingSchedulePayload) =>
      createTeachingSchedule(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_GROUPED_QUERY_KEY });
    },
  });
}

export function useUpdateTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTeachingSchedulePayload;
    }) => updateTeachingSchedule(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_GROUPED_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TEACHING_SCHEDULE_QUERY_KEY, variables.id],
      });
    },
  });
}

export type DeleteScheduleVariables = string | { id: string; deleteGroup?: boolean };

export function useDeleteTeachingSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: DeleteScheduleVariables) => {
      const id = typeof variables === "string" ? variables : variables.id;
      const deleteGroup =
        typeof variables === "object" ? Boolean(variables.deleteGroup) : false;
      return deleteTeachingSchedule(id, deleteGroup);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_GROUPED_QUERY_KEY });
    },
  });
}
