import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Receipt,
  CreditCard,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useInvoiceById } from "@/features/administration/invoice/hooks/useInvoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStatusBadge } from "@/features/administration/invoice/components/table/columns";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import { StudentPaymentModal } from "../components/invoice/StudentPaymentModal";
import { openPaymentProof } from "@/features/administration/invoice/services/invoice.service";
import type { Payment, PaymentStatus } from "@/features/administration/invoice/types/invoice.types";
import { usePageTitle } from "@/hooks/usePageTitle";

const formatRupiah = (val: number = 0) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val);
};

const formatDateTime = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(d) + " WIB";
  } catch {
    return dateStr;
  }
};

const formatDate = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
};

const getPaymentStatusBadge = (status: PaymentStatus) => {
  switch (status) {
    case "approved":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 px-2.5 py-0.5 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          Disetujui Lunas
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 px-2.5 py-0.5 text-[11px] font-semibold border border-rose-200 dark:border-rose-800">
          <XCircle className="h-3 w-3" />
          Ditolak
        </span>
      );
    case "pending":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 px-2.5 py-0.5 text-[11px] font-semibold border border-amber-200 dark:border-amber-800">
          <Clock className="h-3 w-3 animate-pulse" />
          Menunggu Verifikasi Admin
        </span>
      );
  }
};

export default function StudentInvoiceDetailPage({
  backUrl = "/student/invoices",
}: {
  backUrl?: string;
} = {}) {
  const { id } = useParams<{ id: string }>();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const { data: response, isLoading, refetch } = useInvoiceById(id);
  const invoice = response?.data;

  usePageTitle(
    invoice
      ? `Tagihan ${invoice.invoice_number}`
      : "Detail Tagihan"
  );

  if (isLoading) {
    return <FormSkeleton />;
  }

  if (!id || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Receipt className="h-12 w-12 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Data Tagihan tidak ditemukan.
        </p>
        <Link
          to={backUrl}
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar tagihan
        </Link>
      </div>
    );
  }

  const isUnpaid = invoice.status === "unpaid" || invoice.status === "overdue";
  const payments: Payment[] = invoice.payments || [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to={backUrl}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">
                {invoice.invoice_number}
              </h1>
              {getStatusBadge(invoice.status)}
            </div>
            <p className="text-[13px] text-slate-400">
              {invoice.title}
            </p>
          </div>
        </div>

        {isUnpaid && (
          <button
            type="button"
            onClick={() => setIsPaymentOpen(true)}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 w-full sm:w-auto rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition active:scale-95 cursor-pointer"
          >
            <CreditCard className="h-4 w-4 shrink-0" />
            <span>Bayar Sekarang</span>
          </button>
        )}
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Info Tagihan */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-blue-500" />
              <span>Informasi Tagihan</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Judul Tagihan</span>
              <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{invoice.title}</p>
            </div>
            {invoice.program && (
              <div>
                <span className="text-slate-400 block text-[11px]">Program</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">{invoice.program.name}</p>
              </div>
            )}
            <div>
              <span className="text-slate-400 block text-[11px]">Periode Bulan</span>
              <p className="font-medium text-slate-700 dark:text-slate-300">{invoice.billing_period || "-"}</p>
            </div>
            {invoice.created_at && (
              <div>
                <span className="text-slate-400 block text-[11px]">Waktu Diterbitkan</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{formatDateTime(invoice.created_at)}</p>
              </div>
            )}
            <div>
              <span className="text-slate-400 block text-[11px]">Batas Waktu Pembayaran (Jatuh Tempo)</span>
              <p className="font-bold text-rose-600 dark:text-rose-400">{formatDate(invoice.due_date)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Rincian Finansial */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-500" />
              <span>Rincian Biaya</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold">{formatRupiah(invoice.amount)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Diskon / Potongan</span>
                <span>- {formatRupiah(invoice.discount)}</span>
              </div>
            )}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
              <span className="font-bold text-slate-900 dark:text-slate-100">Total Harus Dibayar</span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400">
                {formatRupiah(invoice.total_amount)}
              </span>
            </div>
            {invoice.notes && (
              <div className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-[11.5px] text-slate-500 whitespace-pre-line border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Catatan Tambahan:</span>
                {invoice.notes}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Riwayat Pembayaran */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-5">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <span>Riwayat Pembayaran & Bukti Transfer ({payments.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-400">
              Belum ada riwayat pembayaran yang diunggah. Silakan klik tombol "Bayar Sekarang" di atas.
            </div>
          ) : (
            <div className="space-y-4">
              {payments.map((p: Payment, idx: number) => {
                return (
                  <div
                    key={p.id || idx}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/60 text-xs space-y-3 shadow-2xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                          {p.payment_method === "cash" ? "Pembayaran Tunai (Cash)" : "Transfer Bank"}
                        </span>
                        {getPaymentStatusBadge(p.status)}
                      </div>
                      <span className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                        {formatRupiah(p.paid_amount)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12px] text-slate-500">
                      {p.created_at && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Tanggal Transfer</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{formatDateTime(p.created_at)}</span>
                        </div>
                      )}
                      {p.bank_sender && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Bank Pengirim</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {p.bank_sender} ({p.account_sender_name})
                          </span>
                        </div>
                      )}
                      {p.bank_account && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Rekening Tujuan</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {p.bank_account.bank_name} - {p.bank_account.account_number}
                          </span>
                        </div>
                      )}
                      {p.verified_at && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Tanggal Diverifikasi</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatDateTime(p.verified_at)}</span>
                        </div>
                      )}
                    </div>

                    {p.rejection_reason && (
                      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2 border border-rose-200 dark:border-rose-900/50">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Alasan Penolakan: </span>
                          {p.rejection_reason}
                        </div>
                      </div>
                    )}

                    {p.proof_file && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => openPaymentProof(p.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-blue-600 hover:text-blue-500 dark:text-blue-400 font-semibold text-xs transition cursor-pointer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Buka Foto Bukti Transfer</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment Modal */}
      <StudentPaymentModal
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        invoice={invoice}
        onSuccess={refetch}
      />
    </div>
  );
}
