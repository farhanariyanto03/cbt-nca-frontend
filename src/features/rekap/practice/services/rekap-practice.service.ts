import { api } from "@/lib/axios";
import type {
  RekapPracticeListResponse,
  RekapPracticeDetailResponse,
  RekapPracticeStudentsResponse,
  RekapPracticeQueryParams,
  RekapPracticeStudentsQueryParams,
} from "../types/rekap-practice.types";

export const getPracticeRecap = async (
  params?: RekapPracticeQueryParams
): Promise<RekapPracticeListResponse> => {
  const response = await api.get<RekapPracticeListResponse>("/rekap/practices", {
    params,
  });
  return response.data;
};

export const getPracticeRecapStudents = async (
  modulId: string,
  params?: RekapPracticeStudentsQueryParams
): Promise<RekapPracticeStudentsResponse> => {
  const response = await api.get<RekapPracticeStudentsResponse>(
    `/rekap/practices/modul/${modulId}/students`,
    { params }
  );
  return response.data;
};

export const getPracticeRecapDetail = async (
  practiceId: string
): Promise<RekapPracticeDetailResponse> => {
  const response = await api.get<RekapPracticeDetailResponse>(
    `/rekap/practices/${practiceId}`
  );
  return response.data;
};
