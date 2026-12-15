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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Loader2,
  Calendar,
  User,
  BookOpen,
  FileCheck2,
} from "lucide-react";
import type { TeachingJournal } from "../../types/teaching-journal.types";
import { useVerifyTeachingJournal } from "../../hooks/useTeachingJournals";
import { openTeachingJournalProof } from "../../services/teaching-journal.service";
import { showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";

export interface VerifyJournalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journal: TeachingJournal | null;
  onSuccess?: () => void;
}

export function VerifyJournalModal({
  open,
  onOpenChange,
  journal,
  onSuccess,
}: VerifyJournalModalProps) {
  const [status, setStatus] = useState<"approved" | "cancelled" | "rejected">("approved");
  const [rejectionReason, setRejectionReason] = useState("");
  const [isOpeningProof, setIsOpeningProof] = useState(false);

  const verifyMutation = useVerifyTeachingJournal();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setStatus("approved");
      setRejectionReason("");
    }
    onOpenChange(nextOpen);
  };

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

  const isRejectedOrCancelled = status === "rejected" || status === "cancelled";

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();

    if (isRejectedOrCancelled && !rejectionReason.trim()) {
      showErrorAlert("Perhatian", "Alasan penolakan / pembatalan wajib diisi jika jurnal ditolak.");
      return;
    }

    verifyMutation.mutate(
      {
        id: journal.id,
        payload: {
          status: isRejectedOrCancelled ? "cancelled" : "approved",
          rejection_reason: isRejectedOrCancelled ? rejectionReason.trim() : null,
          reason: isRejectedOrCancelled ? rejectionReason.trim() : null,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast(
            status === "approved"
              ? "Jurnal mengajar berhasil disetujui (Approved)."
              : "Jurnal mengajar berhasil dibatalkan/ditolak (Cancelled)."
          );
          onOpenChange(false);
          setStatus("approved");
          setRejectionReason("");
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMessage =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal Verifikasi", apiMessage || "Terjadi kesalahan saat memverifikasi jurnal.");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          {/* Header */}
          <DialogHeader className="pr-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0 border border-amber-100 dark:border-amber-900/50">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Verifikasi Jurnal Mengajar
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                  Tinjau bukti mengajar dan materi yang diajarkan sebelum menyetujui sesi kelas
                </DialogDescription>
              </div>
            </div>

            {/* Context Summary */}
            <div className="mt-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-xs space-y-1.5 text-left">
              <p className="font-bold text-slate-800 dark:text-slate-200">
                {journal.schedule?.title || "Sesi Mengajar"}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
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
              </div>
            </div>
          </DialogHeader>

          {/* Sticky Scrollable Body */}
          <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4 space-y-4 text-xs">
            {/* Materi */}
            <div className="space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Materi yang Diajarkan
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {journal.material_title}
              </p>
              <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap mt-1 leading-relaxed">
                {journal.material_description}
              </p>
            </div>

            {/* Catatan Siswa */}
            {journal.student_notes && (
              <div className="space-y-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Catatan Siswa / Catatan Tambahan
                </span>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {journal.student_notes}
                </p>
              </div>
            )}

            {/* Foto Bukti */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Foto Bukti Mengajar
              </span>
              <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-2">
                <div className="relative aspect-video max-h-56 w-full overflow-hidden rounded-lg flex items-center justify-center">
                  <img
                    src={journal.proof_image_url || undefined}
                    alt="Bukti Mengajar"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between px-1">
                  <span className="text-[11px] text-slate-400">
                    File: {journal.proof_image}
                  </span>
                  <button
                    type="button"
                    onClick={handleOpenProof}
                    disabled={isOpeningProof}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition cursor-pointer"
                  >
                    {isOpeningProof ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <ExternalLink className="h-3 w-3" />
                    )}
                    Buka Ukuran Penuh
                  </button>
                </div>
              </div>
            </div>

            {/* Decision Radio */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Keputusan Verifikasi <span className="text-rose-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus("approved")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold transition-all cursor-pointer ${
                    status === "approved"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-300 ring-2 ring-emerald-500/20"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Setujui (Approved)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatus("cancelled")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold transition-all cursor-pointer ${
                    isRejectedOrCancelled
                      ? "border-rose-500 bg-rose-50 text-rose-700 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-300 ring-2 ring-rose-500/20"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span>Tolak / Batalkan (Cancelled)</span>
                </button>
              </div>
            </div>

            {/* Rejection Reason textarea */}
            {isRejectedOrCancelled && (
              <div className="space-y-1.5 animate-in fade-in-50 duration-200">
                <Label htmlFor="rejection_reason" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  Alasan Penolakan / Pembatalan <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="rejection_reason"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Jelaskan alasan penolakan agar tentor dapat memperbaikinya (misal: foto bukti tidak jelas, materi tidak sesuai silabus, dll)..."
                  className="text-xs rounded-xl resize-none border-rose-300 dark:border-rose-800 focus-visible:ring-rose-500"
                  required
                />
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  disabled={verifyMutation.isPending}
                  className="rounded-xl text-xs"
                >
                  Batal
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={verifyMutation.isPending}
              className={`rounded-xl text-xs text-white shadow-xs cursor-pointer ${
                status === "approved"
                  ? "bg-emerald-600 hover:bg-emerald-500"
                  : "bg-rose-600 hover:bg-rose-500"
              }`}
            >
              {verifyMutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Memproses...
                </>
              ) : status === "approved" ? (
                "Konfirmasi Setujui"
              ) : (
                "Konfirmasi Tolak"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default VerifyJournalModal;
