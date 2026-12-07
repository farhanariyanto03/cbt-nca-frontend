import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
  Building2,
  Clock,
  User,
  Eye,
  FileText,
} from "lucide-react";
import type { Invoice, Payment } from "../../types/invoice.types";
import { useVerifyPayment } from "../../hooks/useInvoices";
import { getPaymentProofBlob } from "../../services/invoice.service";
import { formatRupiah } from "@/lib/format-price";
import {
  showSuccessToast,
  showErrorAlert,
  showConfirmation,
} from "@/components/ui/sweet-alert";

interface VerifyPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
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

function ProofImagePreview({ payment }: { payment: Payment | null }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(payment?.proof_file));

  const paymentId = payment?.id;
  const proofFile = payment?.proof_file;
  const fallbackUrl = payment?.proof_file_url;

  useEffect(() => {
    if (!paymentId || !proofFile) return;

    let isMounted = true;
    getPaymentProofBlob(paymentId)
      .then((url) => {
        if (isMounted) {
          setBlobUrl(url);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error("Gagal mengambil blob bukti:", err);
        if (isMounted) {
          if (fallbackUrl) setBlobUrl(fallbackUrl);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [paymentId, proofFile, fallbackUrl]);

  const proofUrl = blobUrl || fallbackUrl || null;
  const isPdf =
    Boolean(proofFile?.toLowerCase().endsWith(".pdf")) ||
    Boolean(fallbackUrl?.toLowerCase().includes(".pdf"));

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[220px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-slate-500 text-xs gap-2.5">
        <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
        <span className="font-medium text-slate-600 dark:text-slate-300">
          Memuat bukti transfer dari storage private...
        </span>
      </div>
    );
  }

  if (proofUrl) {
    if (isPdf) {
      return (
        <div className="relative h-[220px] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900/95 dark:bg-slate-950 flex flex-col items-center justify-center p-4 text-center group shadow-xs">
          <FileText className="h-12 w-12 text-rose-400 mb-2" />
          <span className="text-xs font-bold text-white max-w-[240px] truncate mb-1">
            {proofFile?.split("/").pop() || "bukti_transfer.pdf"}
          </span>
          <span className="text-[11px] text-slate-400 mb-3">
            Format Dokumen PDF Bukti Transfer
          </span>
          <a
            href={proofUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold border border-white/20 transition cursor-pointer shadow-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buka PDF di Tab Baru</span>
          </a>
        </div>
      );
    }

    return (
      <div className="relative h-[220px] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 flex items-center justify-center group shadow-xs">
        {/* Blurred backdrop image */}
        <img
          src={proofUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover blur-md opacity-35 scale-105 pointer-events-none"
        />
        {/* Crisp focused receipt image */}
        <img
          src={proofUrl}
          alt="Bukti Transfer"
          className="relative z-10 max-h-[220px] max-w-full object-contain p-2 drop-shadow-md rounded-xl transition duration-200"
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />

        {/* Top Action Button: Open in Full Tab */}
        <div className="absolute top-2.5 right-2.5 z-20">
          <button
            type="button"
            title="Buka Gambar Ukuran Penuh"
            onClick={() => window.open(proofUrl, "_blank")}
            className="h-7 w-7 rounded-lg bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer border border-white/10 shadow-xs"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom glassmorphic info bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-3 pt-6 flex items-center justify-between text-white rounded-b-2xl">
          <span className="text-xs font-bold truncate text-slate-100 max-w-[180px]">
            {proofFile?.split("/").pop() || "bukti_transfer.jpg"}
          </span>

          <a
            href={proofUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/20 hover:bg-white/35 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 transition cursor-pointer shadow-xs"
          >
            <span>Buka Tab</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-[220px] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-slate-400 text-xs text-center gap-2">
      <ImageIcon className="h-8 w-8 text-slate-300 dark:text-slate-600" />
      <span>Tidak ada lampiran foto bukti pembayaran</span>
    </div>
  );
}

export function VerifyPaymentModal({
  open,
  onOpenChange,
  invoice,
  onSuccess,
}: VerifyPaymentModalProps) {
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const verifyMutation = useVerifyPayment();

  if (!invoice) return null;

  // Grab the latest payment or pending payment
  const payment: Payment | null =
    invoice.latest_payment ||
    (invoice.payments && invoice.payments.length > 0
      ? invoice.payments[invoice.payments.length - 1]
      : null);

  const handleClose = () => {
    if (verifyMutation.isPending) return;
    setRejectMode(false);
    setRejectionReason("");
    onOpenChange(false);
  };

  const handleApprove = async () => {
    if (!payment) return;

    const confirm = await showConfirmation(
      "Konfirmasi Verifikasi",
      `Apakah Anda yakin ingin menyetujui pembayaran sebesar ${formatRupiah(payment.paid_amount)} untuk tagihan ${invoice.invoice_number}? Status tagihan akan berubah menjadi Lunas.`,
      "Ya, Setujui Lunas",
      "Batal",
      "question"
    );

    if (confirm.isConfirmed) {
      verifyMutation.mutate(
        {
          id: payment.id,
          payload: { status: "approved" },
        },
        {
          onSuccess: () => {
            showSuccessToast("Pembayaran berhasil diverifikasi dan tagihan lunas!");
            handleClose();
            onSuccess?.();
          },
          onError: (err: unknown) => {
            const apiMsg =
              err && typeof err === "object" && "response" in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal Verifikasi", apiMsg || "Terjadi kesalahan saat memverifikasi.");
          },
        }
      );
    }
  };

  const handleReject = () => {
    if (!payment) return;
    if (!rejectionReason.trim()) {
      showErrorAlert("Perhatian", "Harap isi alasan penolakan pembayaran.");
      return;
    }

    verifyMutation.mutate(
      {
        id: payment.id,
        payload: {
          status: "rejected",
          rejection_reason: rejectionReason,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast("Bukti pembayaran ditolak. Siswa dapat mengunggah bukti baru.");
          handleClose();
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMsg =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal Menolak", apiMsg || "Terjadi kesalahan saat menolak pembayaran.");
        },
      }
    );
  };

  const studentName = invoice.profile?.name || invoice.student?.name || "Siswa";

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="sm:max-w-3xl md:max-w-4xl p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0 border border-amber-100 dark:border-amber-900/50">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  Verifikasi Pembayaran Siswa
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Periksa data transfer bank dan validasi berkas bukti pembayaran siswa
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="-mx-4 no-scrollbar max-h-[60vh] overflow-y-auto px-4 space-y-5">
            {/* 1. Ringkasan Tagihan Siswa Banner */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    {invoice.invoice_number}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                    <User className="h-3 w-3 text-slate-400" />
                    {studentName}
                  </span>
                  {invoice.billing_period && (
                    <>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-[11px] font-medium text-slate-500">
                        Periode {invoice.billing_period}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {invoice.title}
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-0.5">
                  Total Tagihan
                </span>
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
                  {formatRupiah(invoice.total_amount)}
                </span>
              </div>
            </div>

            {payment ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
                {/* Left Column (7 cols): Data Transfer */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-blue-500" />
                    1. Rincian Konfirmasi Transfer Siswa
                  </span>

                  {/* Grid 4 Kartu Data */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[11px] text-slate-400 block mb-1">
                        Nominal Ditransfer
                      </span>
                      <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                        {formatRupiah(payment.paid_amount)}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[11px] text-slate-400 block mb-1 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        Tanggal Transfer
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {formatDateTime(payment.created_at || payment.payment_date)}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[11px] text-slate-400 block mb-1">
                        Bank Pengirim
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {payment.bank_sender || "-"}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 bg-white dark:bg-slate-900 shadow-2xs">
                      <span className="text-[11px] text-slate-400 block mb-1">
                        Atas Nama Pengirim
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block">
                        {payment.account_sender_name || "-"}
                      </span>
                    </div>
                  </div>

                  {/* Rekening Tujuan Bimbel */}
                  {payment.bank_account && (
                    <div className="rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-blue-700 dark:text-blue-400 block mb-1 text-[11px] uppercase tracking-wider">
                        Tujuan Rekening Bimbel:
                      </span>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                          {payment.bank_account.bank_name} - {payment.bank_account.account_number}
                        </span>
                        <span className="text-xs text-slate-500">
                          a.n. {payment.bank_account.account_holder_name}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Catatan Dari Siswa jika ada */}
                  {payment.notes && (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-3.5 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1 text-[11px] uppercase tracking-wider">
                        Catatan Dari Siswa:
                      </span>
                      <p className="whitespace-pre-line">{payment.notes}</p>
                    </div>
                  )}
                </div>

                {/* Right Column (5 cols): Foto Bukti Transfer Preview */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    2. Foto / Berkas Bukti Transfer
                  </span>

                  <ProofImagePreview payment={payment} />
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>Belum ada data rekaman bukti pembayaran untuk diverifikasi.</span>
              </div>
            )}

            {/* Form Alasan Penolakan jika Reject Mode aktif */}
            {rejectMode && (
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/30 p-4 space-y-2 animate-in fade-in">
                <Label
                  htmlFor="rejection_reason"
                  className="text-xs font-bold text-rose-700 dark:text-rose-400"
                >
                  Alasan Penolakan Pembayaran <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="rejection_reason"
                  placeholder="Contoh: Bukti transfer tidak terbaca / nominal tidak sesuai / mutasi rekening belum masuk..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  className="text-xs rounded-xl border-rose-200 dark:border-rose-900"
                />
                <p className="text-[11px] text-rose-600/80 dark:text-rose-400/80">
                  Alasan penolakan ini akan langsung muncul di halaman akun siswa agar dapat mengunggah ulang bukti baru.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="flex items-center justify-between w-full pt-2">
            {!rejectMode ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRejectMode(true)}
                  disabled={verifyMutation.isPending || !payment}
                  className="rounded-xl px-5 py-4.5 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 dark:border-rose-900 cursor-pointer gap-1.5"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Tolak Pembayaran</span>
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={handleApprove}
                    disabled={verifyMutation.isPending || !payment}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-4.5 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                  >
                    {verifyMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Memverifikasi...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Setujui</span>
                      </>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-end w-full gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRejectMode(false);
                    setRejectionReason("");
                  }}
                  disabled={verifyMutation.isPending}
                  className="rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Batal Tolak
                </Button>
                <Button
                  type="button"
                  onClick={handleReject}
                  disabled={verifyMutation.isPending || !rejectionReason.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white px-6 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                >
                  {verifyMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengirim Penolakan...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" />
                      <span>Kirim Penolakan</span>
                    </>
                  )}
                </Button>
              </div>
            )}
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
