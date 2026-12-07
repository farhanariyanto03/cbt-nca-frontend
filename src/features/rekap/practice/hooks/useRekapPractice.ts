import { useQuery } from "@tanstack/react-query";
import {
  getPracticeRecap,
  getPracticeRecapDetail,
  getPracticeRecapStudents,
} from "../services/rekap-practice.service";
import type {
  RekapPracticeQueryParams,
  RekapPracticeStudentsQueryParams,
} from "../types/rekap-practice.types";

export const rekapPracticeKeys = {
  all: ["rekap-practices"] as const,
  list: (params?: RekapPracticeQueryParams) =>
    [...rekapPracticeKeys.all, "list", params] as const,
  students: (modulId: string, params?: RekapPracticeStudentsQueryParams) =>
    [...rekapPracticeKeys.all, "students", modulId, params] as const,
  detail: (id: string) => [...rekapPracticeKeys.all, "detail", id] as const,
};

export function useRekapPracticeList(params?: RekapPracticeQueryParams) {
  return useQuery({
    queryKey: rekapPracticeKeys.list(params),
    queryFn: () => getPracticeRecap(params),
    staleTime: 30 * 1000,
  });
}

export function useRekapPracticeStudents(
  modulId?: string,
  params?: RekapPracticeStudentsQueryParams
) {
  return useQuery({
    queryKey: rekapPracticeKeys.students(modulId || "", params),
    queryFn: () => getPracticeRecapStudents(modulId!, params),
    enabled: Boolean(modulId),
    staleTime: 30 * 1000,
  });
}

export function useRekapPracticeDetail(practiceId: string | null) {
  return useQuery({
    queryKey: rekapPracticeKeys.detail(practiceId || ""),
    queryFn: () => getPracticeRecapDetail(practiceId!),
    enabled: Boolean(practiceId),
    staleTime: 30 * 1000,
  });
}
