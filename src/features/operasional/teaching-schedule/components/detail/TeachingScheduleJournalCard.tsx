import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JournalStatusBadge } from "@/components/ui/status-badge";
import {
  FileCheck2,
  Plus,
  Edit2,
  ShieldCheck,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type { TeachingSchedule } from "../../types/teaching-schedule.types";
import { SubmitJournalModal } from "@/features/operasional/teaching-journal/components/modal/SubmitJournalModal";
import { openTeachingJournalProof } from "@/features/operasional/teaching-journal/services/teaching-journal.service";
import { useApproveJournalWithConfirmation } from "@/features/operasional/teaching-journal/hooks/useTeachingJournals";
import { useHasPermission } from "@/hooks/useHasPermission";
import { isTeachingDatePassedOrToday } from "../table/columns";

export interface TeachingScheduleJournalCardProps {
  schedule: TeachingSchedule;
  onRefresh?: () => void;
}

const formatDateTime = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return (
      new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d) + " WIB"
    );
  } catch {
    return dateStr;
  }
};

export function TeachingScheduleJournalCard({
  schedule,
  onRefresh,
}: TeachingScheduleJournalCardProps) {
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isOpeningProof, setIsOpeningProof] = useState(false);

  const { hasPermission } = useHasPermission();

  const canSubmitJournal = hasPermission("teaching-journals.submit");
  const canVerifyJournal = hasPermission("teaching-journals.approved");
  const { handleApproveWithConfirmation, isApproving } =
    useApproveJournalWithConfirmation(onRefresh);

  const canSubmitOrEdit = canSubmitJournal;

  const journal = schedule.journal;
  const hasJournal = Boolean(journal);

  const isApproved = journal?.status === "approved";
  const isPending = journal?.status === "submitted";
  const isRejected = journal?.status === "rejected" || journal?.status === "cancelled";

  const handleOpenProof = async () => {
    if (!journal) return;
    try {
      setIsOpeningProof(true);
      if (journal.proof_image_url) {
        window.open(journal.proof_image_url, "_blank");
      } else {
        await openTeachingJournalProof(journal.id);
      }
    } catch (e) {
      console.error("Gagal membuka bukti foto:", e);
    } finally {
      setIsOpeningProof(false);
    }
  };

  return (
    <>
      <Card className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-blue-500 shrink-0" />
            <span>Jurnal Mengajar & Bukti Dokumentasi</span>
          </CardTitle>

          {hasJournal && journal && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <JournalStatusBadge status={journal.status} size="sm" />
            </div>
          )}
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {!journal ? (
            /* Empty State: Belum Ada Jurnal */
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-slate-50/50 dark:bg-slate-900/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mb-3">
                <FileCheck2 className="h-6 w-6 stroke-[1.8]" />
              </div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Belum Ada Jurnal Mengajar
              </h4>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Tentor belum mengunggah bukti foto pelaksanaan mengajar dan rincian materi yang telah diajarkan untuk sesi ini.
              </p>

              {!isTeachingDatePassedOrToday(schedule.teaching_date) ? (
                <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-2.5 text-xs text-slate-500">
                  Pengisian jurnal mengajar baru dapat dilakukan pada atau setelah tanggal jadwal pelaksanaan (
                  {schedule.teaching_date}).
                </div>
              ) : canSubmitOrEdit && schedule.status !== "cancelled" && (
                <Button
                  onClick={() => setIsSubmitOpen(true)}
                  className="mt-4 rounded-xl text-xs bg-blue-600 hover:bg-blue-500 text-white shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Isi Jurnal Mengajar
                </Button>
              )}
            </div>
          ) : (
            /* Filled State: Ada Jurnal Mengajar */
            <div className="space-y-5 text-xs">
              {/* Alert Penolakan jika rejected */}
              {isRejected && journal.rejection_reason && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/40 p-4 text-rose-700 dark:text-rose-300 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs">
                    <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span>
                      {journal?.status === "cancelled"
                        ? "Jurnal Dibatalkan (Perlu Revisi):"
                        : "Jurnal Ditolak (Perlu Revisi):"}
                    </span>
                  </div>
                  <p className="text-xs pl-6 leading-relaxed whitespace-pre-wrap">
                    {journal.rejection_reason}
                  </p>
                </div>
              )}

              {/* Info Approval jika approved */}
              {isApproved && journal.approver?.name && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/40 p-3.5 text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      Jurnal telah disetujui oleh: <strong>{journal.approver.name}</strong>
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                    {formatDateTime(journal.approved_at)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Materi & Catatan (2 cols) */}
                <div className="lg:col-span-2 space-y-4">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Judul Materi Pelajaran</span>
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-0.5">
                      {journal.material_title}
                    </p>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">Rincian Pembahasan</span>
                    <p className="font-normal text-slate-700 dark:text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">
                      {journal.material_description}
                    </p>
                  </div>

                  {journal.student_notes && (
                    <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
                      <span className="text-slate-400 block text-[11px] font-semibold uppercase tracking-wider mb-1">
                        Catatan Khusus untuk Siswa
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {journal.student_notes}
                      </p>
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 pt-1">
                    Dikirim pada: {formatDateTime(journal.submitted_at || journal.created_at)}
                  </div>
                </div>

                {/* Foto Bukti Mengajar (1 col) */}
                <div className="space-y-2">
                  <span className="text-slate-400 block text-[11px]">Foto Bukti Mengajar</span>
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-2 group">
                    <div className="relative aspect-video max-h-48 w-full overflow-hidden rounded-lg flex items-center justify-center">
                      <img
                        src={journal.proof_image_url || undefined}
                        alt="Bukti Mengajar"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between px-1">
                      <button
                        type="button"
                        onClick={handleOpenProof}
                        disabled={isOpeningProof}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition cursor-pointer"
                      >
                        {isOpeningProof ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5" />
                        )}
                        Lihat Foto Penuh
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                {!isApproved && canSubmitOrEdit && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isApproving}
                    onClick={() => setIsSubmitOpen(true)}
                    className="w-full sm:w-auto justify-center rounded-xl text-xs inline-flex items-center gap-1.5 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                  >
                    <Edit2 className="h-3.5 w-3.5 shrink-0" />
                    Revisi Jurnal
                  </Button>
                )}

                {isPending && canVerifyJournal && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={isApproving}
                    onClick={() => handleApproveWithConfirmation(journal.id)}
                    className="w-full sm:w-auto justify-center rounded-xl text-xs bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    {isApproving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    )}
                    {isApproving ? "Memverifikasi..." : "Verifikasi Jurnal"}
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <SubmitJournalModal
        open={isSubmitOpen}
        onOpenChange={setIsSubmitOpen}
        schedule={schedule}
        journal={journal}
        onSuccess={onRefresh}
      />
    </>
  );
}

export default TeachingScheduleJournalCard;
