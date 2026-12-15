import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllTeachingJournals,
  getTeachingJournalById,
  submitTeachingJournal,
  verifyTeachingJournal,
  approveTeachingJournal,
  cancelTeachingJournal,
} from "../services/teaching-journal.service";
import type {
  TeachingJournalQueryParams,
  SubmitTeachingJournalPayload,
  VerifyTeachingJournalPayload,
} from "../types/teaching-journal.types";
import { TEACHING_SCHEDULE_QUERY_KEY } from "@/features/operasional/teaching-schedule/hooks/useTeachingSchedules";
import { showConfirmation, showErrorAlert, showSuccessToast } from "@/components/ui/sweet-alert";

export const TEACHING_JOURNALS_QUERY_KEY = ["teaching-journals"];

export function useTeachingJournals(params?: TeachingJournalQueryParams) {
  return useQuery({
    queryKey: [...TEACHING_JOURNALS_QUERY_KEY, params],
    queryFn: () => getAllTeachingJournals(params),
  });
}

export function useTeachingJournalById(id?: string | null) {
  return useQuery({
    queryKey: [...TEACHING_JOURNALS_QUERY_KEY, id],
    queryFn: () => (id ? getTeachingJournalById(id) : Promise.reject("ID required")),
    enabled: Boolean(id),
  });
}

export function useSubmitTeachingJournal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      scheduleId,
      payload,
    }: {
      scheduleId: string;
      payload: SubmitTeachingJournalPayload;
    }) => submitTeachingJournal(scheduleId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TEACHING_JOURNALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TEACHING_SCHEDULE_QUERY_KEY, variables.scheduleId],
      });
    },
  });
}

export function useVerifyTeachingJournal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: VerifyTeachingJournalPayload;
    }) => verifyTeachingJournal(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TEACHING_JOURNALS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TEACHING_JOURNALS_QUERY_KEY, variables.id],
      });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
    },
  });
}

export function useApproveTeachingJournal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approveTeachingJournal(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: TEACHING_JOURNALS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TEACHING_JOURNALS_QUERY_KEY, id],
      });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
    },
  });
}

export function useCancelTeachingJournal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      cancelTeachingJournal(id, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: TEACHING_JOURNALS_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: [...TEACHING_JOURNALS_QUERY_KEY, variables.id],
      });
      queryClient.invalidateQueries({ queryKey: TEACHING_SCHEDULE_QUERY_KEY });
    },
  });
}

export function useApproveJournalWithConfirmation(onSuccess?: () => void) {
  const approveMutation = useApproveTeachingJournal();

  const handleApproveWithConfirmation = async (journalId: string) => {
    const result = await showConfirmation(
      "Verifikasi Jurnal Mengajar",
      "Apakah Anda yakin ingin memverifikasi dan menyetujui jurnal mengajar ini?",
      "Ya, Verifikasi",
      "Batal",
      "question"
    );

    if (!result.isConfirmed) return;

    approveMutation.mutate(journalId, {
      onSuccess: () => {
        showSuccessToast("Jurnal mengajar berhasil diverifikasi.");
        onSuccess?.();
      },
      onError: (err: unknown) => {
        const apiMessage =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        showErrorAlert(
          "Gagal Verifikasi",
          apiMessage || "Terjadi kesalahan saat memverifikasi jurnal."
        );
      },
    });
  };

  return {
    handleApproveWithConfirmation,
    isApproving: approveMutation.isPending,
  };
}

