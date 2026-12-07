import { api } from "@/lib/axios";
import type {
  TeachingJournal,
  TeachingJournalApiResponse,
  TeachingJournalQueryParams,
  SubmitTeachingJournalPayload,
  VerifyTeachingJournalPayload,
} from "../types/teaching-journal.types";

// GET ALL TEACHING JOURNALS
export const getAllTeachingJournals = async (
  params?: TeachingJournalQueryParams
): Promise<TeachingJournalApiResponse<TeachingJournal[]>> => {
  const response = await api.get("/teaching-journals", { params });
  return response.data;
};

// GET TEACHING JOURNAL BY ID
export const getTeachingJournalById = async (
  id: string
): Promise<TeachingJournalApiResponse<TeachingJournal>> => {
  const response = await api.get(`/teaching-journals/${id}`);
  return response.data;
};

// SUBMIT TEACHING JOURNAL (TENTOR)
export const submitTeachingJournal = async (
  scheduleId: string,
  payload: SubmitTeachingJournalPayload
): Promise<TeachingJournalApiResponse<TeachingJournal>> => {
  const formData = new FormData();
  formData.append("material_title", payload.material_title);
  formData.append("material_description", payload.material_description);

  if (payload.student_notes) {
    formData.append("student_notes", payload.student_notes);
  }

  if (payload.proof_image) {
    formData.append("proof_image", payload.proof_image);
  }

  const response = await api.post(`/teaching-schedules/${scheduleId}/journal`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// APPROVE TEACHING JOURNAL (OWNER)
export const approveTeachingJournal = async (
  id: string
): Promise<TeachingJournalApiResponse<TeachingJournal>> => {
  const response = await api.patch(`/teaching-journals/${id}/approve`);
  return response.data;
};

// CANCEL TEACHING JOURNAL (OWNER)
export const cancelTeachingJournal = async (
  id: string,
  reason?: string
): Promise<TeachingJournalApiResponse<TeachingJournal>> => {
  const response = await api.patch(`/teaching-journals/${id}/cancel`, {
    reason,
    rejection_reason: reason,
  });
  return response.data;
};

// VERIFY TEACHING JOURNAL (OWNER / ADMIN)
export const verifyTeachingJournal = async (
  id: string,
  payload: VerifyTeachingJournalPayload
): Promise<TeachingJournalApiResponse<TeachingJournal>> => {
  if (payload.status === "approved") {
    return approveTeachingJournal(id);
  }
  return cancelTeachingJournal(id, payload.rejection_reason || payload.reason || undefined);
};

// FETCH SECURE PROOF IMAGE BLOB (PRIVATE DISK)
export const getTeachingJournalProofBlob = async (journalId: string): Promise<string> => {
  const response = await api.get(`/teaching-journals/${journalId}/proof`, {
    responseType: "blob",
  });
  return URL.createObjectURL(response.data);
};

// OPEN PROOF IMAGE IN NEW TAB
export const openTeachingJournalProof = async (journalId: string): Promise<void> => {
  const blobUrl = await getTeachingJournalProofBlob(journalId);
  window.open(blobUrl, "_blank");
};

