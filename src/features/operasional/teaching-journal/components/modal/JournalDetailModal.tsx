import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { JournalStatusBadge } from "@/components/ui/status-badge";
import {
  BookOpen,
  Calendar,
  Clock,
  User,
  ExternalLink,
  Loader2,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  ShieldCheck,
} from "lucide-react";
import type { TeachingJournal } from "../../types/teaching-journal.types";
import { openTeachingJournalProof } from "../../services/teaching-journal.service";
import { useApproveJournalWithConfirmation } from "../../hooks/useTeachingJournals";
import { useHasPermission } from "@/hooks/useHasPermission";

export interface JournalDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journal: TeachingJournal | null;
  onEdit?: (journal: TeachingJournal) => void;
  onSuccess?: () => void;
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

export function JournalDetailModal({
  open,
  onOpenChange,
  journal,
  onEdit,
  onSuccess,
}: JournalDetailModalProps) {
  const [isOpeningProof, setIsOpeningProof] = useState(false);
  const { hasPermission } = useHasPermission();
  const canVerify = hasPermission("teaching-journals.approved");
  const { handleApproveWithConfirmation, isApproving } = useApproveJournalWithConfirmation(() => {
    onOpenChange(false);
    onSuccess?.();
  });

  if (!journal) return null;

  const handleOpenProof = async () => {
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

  const isPendingVerification = journal.status === "submitted";
  const isApproved = journal.status === "approved";
  const isRejected = journal.status === "rejected" || journal.status === "cancelled";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-xl p-4 sm:p-6 gap-4">
        {/* Header */}
        <DialogHeader className="pr-7 space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 text-left">
                <DialogTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  Detail Jurnal Mengajar
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  Dokumentasi materi dan foto bukti pelaksanaan sesi mengajar
                </DialogDescription>
              </div>
            </div>

            <div className="self-start sm:self-auto shrink-0">
              <JournalStatusBadge status={journal.status} size="md" />
            </div>
          </div>

          {/* Schedule Info */}
          <div className="mt-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-1.5 text-left">
            <p className="font-bold text-slate-800 dark:text-slate-200 break-words">
              {journal.schedule?.title || "Sesi Mengajar"}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
              {journal.tentor?.name && (
                <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-blue-500" />
                  {journal.tentor.name}
                </span>
              )}
              {journal.schedule?.program?.name && (
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                  {journal.schedule.program.name}
                </span>
              )}
              {journal.schedule?.teaching_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-amber-500" />
                  {journal.schedule.teaching_date}
                </span>
              )}
              {journal.schedule?.start_time && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-500" />
                  {journal.schedule.start_time} - {journal.schedule.end_time}
                </span>
              )}
            </div>
          </div>
        </DialogHeader>

        {/* Sticky Scrollable Body */}
        <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 no-scrollbar max-h-[55vh] sm:max-h-[60vh] overflow-y-auto space-y-3.5 sm:space-y-4 text-xs">
          {/* Rejection Alert */}
          {isRejected && journal.rejection_reason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/40 p-4 text-rose-700 dark:text-rose-300 space-y-1">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>Alasan Penolakan oleh Owner / Admin:</span>
              </div>
              <p className="text-xs pl-6 leading-relaxed whitespace-pre-wrap">
                {journal.rejection_reason}
              </p>
            </div>
          )}

          {/* Approved Info */}
          {isApproved && journal.approver?.name && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/40 p-3.5 text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  Disetujui oleh: <strong>{journal.approver.name}</strong>
                </span>
              </div>
              <span className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80">
                {formatDateTime(journal.approved_at)}
              </span>
            </div>
          )}

          {/* Material Title & Description */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Materi Pelajaran yang Disampaikan
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {journal.material_title}
            </p>
            <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {journal.material_description}
            </p>
          </div>

          {/* Student Notes */}
          {journal.student_notes && (
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Catatan Evaluasi / Catatan Siswa
              </span>
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {journal.student_notes}
              </p>
            </div>
          )}

          {/* Proof Image */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Foto Bukti Pelaksanaan Mengajar
            </span>
            <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-2">
              <div className="relative aspect-video max-h-60 w-full overflow-hidden rounded-lg flex items-center justify-center">
                <img
                  src={journal.proof_image_url || undefined}
                  alt="Bukti Mengajar"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-1">
                <span className="text-[11px] text-slate-400">
                  Dikirim pada: {formatDateTime(journal.submitted_at || journal.created_at)}
                </span>
                <button
                  type="button"
                  onClick={handleOpenProof}
                  disabled={isOpeningProof}
                  className="inline-flex items-center gap-1 self-start sm:self-auto text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition cursor-pointer"
                >
                  {isOpeningProof ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <ExternalLink className="h-3 w-3" />
                  )}
                  Buka Gambar Asli
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                disabled={isApproving}
                className="w-full sm:w-auto justify-center rounded-xl text-xs"
              >
                Tutup
              </Button>
            }
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            {!isApproved && onEdit && (
              <Button
                type="button"
                variant="outline"
                disabled={isApproving}
                onClick={() => {
                  onOpenChange(false);
                  onEdit(journal);
                }}
                className="w-full sm:w-auto justify-center rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>Revisi Jurnal</span>
              </Button>
            )}

            {isPendingVerification && canVerify && (
              <Button
                type="button"
                disabled={isApproving}
                onClick={() => handleApproveWithConfirmation(journal.id)}
                className="w-full sm:w-auto justify-center rounded-xl text-xs bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {isApproving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{isApproving ? "Memverifikasi..." : "Verifikasi Jurnal"}</span>
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default JournalDetailModal;

