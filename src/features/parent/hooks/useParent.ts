import { useQuery } from "@tanstack/react-query";
import {
  getParentExamRecap,
  getParentPracticeRecap,
} from "../services/parent.service";
import type {
  ParentExamRecapQueryParams,
  RekapPracticeQueryParams,
} from "../types/parent.types";

export const PARENT_QUERY_KEY = ["parent-recap"];

export function useParentExamRecap(params?: ParentExamRecapQueryParams) {
  return useQuery({
    queryKey: [...PARENT_QUERY_KEY, "exams", params],
    queryFn: () => getParentExamRecap(params),
  });
}

export function useParentPracticeRecap(params?: RekapPracticeQueryParams) {
  return useQuery({
    queryKey: [...PARENT_QUERY_KEY, "practices", params],
    queryFn: () => getParentPracticeRecap(params),
  });
}
