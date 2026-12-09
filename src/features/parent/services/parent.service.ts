import { api } from "@/lib/axios";
import type {
  ParentExamRecapQueryParams,
  ParentExamRecapResponse,
  RekapPracticeListResponse,
  RekapPracticeQueryParams,
} from "../types/parent.types";

export async function getParentExamRecap(
  params?: ParentExamRecapQueryParams
): Promise<ParentExamRecapResponse> {
  const response = await api.get<ParentExamRecapResponse>("/rekap/exams", {
    params,
  });
  return response.data;
}

export async function getParentPracticeRecap(
  params?: RekapPracticeQueryParams
): Promise<RekapPracticeListResponse> {
  const response = await api.get<RekapPracticeListResponse>("/rekap/practices", {
    params,
  });
  return response.data;
}
