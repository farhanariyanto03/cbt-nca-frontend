import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Receipt,
  User,
  GraduationCap,
  CreditCard,
  Edit3,
  FileCheck2,
  Banknote,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { useInvoiceById } from "../hooks/useInvoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InvoiceStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import { VerifyPaymentModal } from "../components/modal/VerifyPaymentModal";
import { RecordCashModal } from "../components/modal/RecordCashModal";
import { RecordTransferModal } from "../components/modal/RecordTransferModal";
import { openPaymentProof } from "../services/invoice.service";
import {
  getCycleMeta,
  resolveEnrolledPrograms,
  resolveProgramBreakdown,
} from "../components/form/invoice-form.helpers";
import type { Payment } from "../types/invoice.types";
import { useHasPermission } from "@/hooks/useHasPermission";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatRupiah } from "@/lib/format-price";
import { formatDate, formatDateTime } from "@/lib/format-date";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();

  const canVerify = hasPermission("payments.verify");
  const canPayCash = hasPermission("payments.create");
  const canUpdate = hasPermission("invoices.update");

  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [isCashOpen, setIsCashOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  const { data: response, isLoading, refetch } = useInvoiceById(id);
  const invoice = response?.data;

  usePageTitle(
    invoice
      ? `Detail Tagihan - ${invoice.invoice_number}`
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
          to="/administrasi/invoices"
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar tagihan
        </Link>
      </div>
    );
  }

  const studentName = invoice.profile?.name || invoice.student?.name || "Siswa";
  const studentEmail = invoice.profile?.user?.email || "-";
  const studentPhone = invoice.profile?.phone || "-";
  const enrolledPrograms = resolveEnrolledPrograms(invoice.profile ?? null);
  const programBreakdown = resolveProgramBreakdown(
    enrolledPrograms,
    Number(invoice.amount || 0),
    Number(invoice.period_months ?? 1)
  );
  const programName = invoice.program?.name || "Tidak Terikat Program";
  const payments: Payment[] = invoice.payments || [];

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/administrasi/invoices"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {invoice.invoice_number}
              </h1>
              <InvoiceStatusBadge status={invoice.status} />
            </div>
            <p className="text-[13px] text-slate-400">
              {invoice.title}
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          {invoice.status === "pending" && canVerify && (
            <button
              onClick={() => setIsVerifyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
            >
              <FileCheck2 className="h-4 w-4" />
              <span>Verifikasi Bukti</span>
            </button>
          )}

          {(invoice.status === "unpaid" || invoice.status === "partial" || invoice.status === "overdue") && canPayCash && (
            <>
              <button
                onClick={() => setIsCashOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
              >
                <Banknote className="h-4 w-4" />
                <span>Bayar Cash</span>
              </button>

              <button
                onClick={() => setIsTransferOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Bayar Transfer</span>
              </button>
            </>
          )}

          {canUpdate && !["paid", "approved", "pending"].includes(invoice.status) && (
            <button
              onClick={() => navigate(`/administrasi/invoices/update/${invoice.id}`)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              <Edit3 className="h-4 w-4" />
              <span>Ubah Tagihan</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Siswa & Bimbel */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <User className="h-4 w-4 text-blue-500" />
              <span>Informasi Siswa</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Nama Lengkap</span>
              <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{studentName}</p>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Email</span>
              <p className="font-medium text-slate-700 dark:text-slate-300">{studentEmail}</p>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Nomor Telepon</span>
              <p className="font-medium text-slate-700 dark:text-slate-300">{studentPhone}</p>
            </div>
          </CardContent>
        </Card>

        {/* Program & Jadwal */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-indigo-500" />
              <span>Program & Periode</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Program Belajar</span>
              {invoice.program ? (
                <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{programName}</p>
              ) : programBreakdown.length > 0 ? (
                <div className="mt-1 flex flex-col gap-1.5">
                  {programBreakdown.map((prog) => {
                    const meta = getCycleMeta(prog.billing_cycle);
                    return (
                      <div
                        key={prog.id}
                        className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-2.5 py-1.5"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {prog.name}
                          </span>
                          <span className="shrink-0 rounded bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 text-[10px] font-semibold text-blue-600 dark:text-blue-300">
                            {meta.label}
                          </span>
                        </div>
                        <div className="shrink-0 text-[11px] text-right">
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatRupiah(prog.unit_price)}
                            {meta.unit}
                            {prog.inferredQty !== null
                              ? ` × ${prog.inferredQty} ${meta.qtyUnit}`
                              : ""}
                          </span>
                          {prog.subtotal !== null && (
                            <span className="ml-1.5 font-bold text-slate-800 dark:text-slate-100">
                              = {formatRupiah(prog.subtotal)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{programName}</p>
              )}
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Periode Tagihan</span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {invoice.billing_period || "-"}
                </p>
                {(invoice.period_months ?? 1) > 1 && (
                  <span className="inline-flex items-center rounded bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                    Paket {invoice.period_months} Bulan
                  </span>
                )}
              </div>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Ketentuan Cicilan</span>
              <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                {invoice.installment_count
                  ? `Maksimal ${invoice.installment_count}x cicilan`
                  : "Bebas / Tidak dibatasi"}
              </p>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Jatuh Tempo</span>
              <p className="font-bold text-rose-600 dark:text-rose-400">
                {formatDate(invoice.due_date)}
              </p>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Tanggal Pelunasan</span>
              <p className="font-medium text-slate-700 dark:text-slate-300">
                {invoice.paid_at ? formatDateTime(invoice.paid_at) : "Belum lunas"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Finansial */}
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-emerald-500" />
              <span>Rincian Finansial</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            <div className="flex justify-between items-center text-slate-600 dark:text-slate-400">
              <span>Subtotal Tagihan</span>
              <span className="font-semibold">{formatRupiah(invoice.amount)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Diskon / Potongan</span>
                <span>- {formatRupiah(invoice.discount)}</span>
              </div>
            )}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-center">
              <span className="font-bold text-slate-900 dark:text-slate-100">Total Tagihan</span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400">
                {formatRupiah(invoice.total_amount)}
              </span>
            </div>
            {Number(invoice.paid_amount ?? 0) > 0 && invoice.status !== "paid" && (
              <>
                <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Sudah Dibayar</span>
                  <span>- {formatRupiah(invoice.paid_amount ?? 0)}</span>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex justify-between items-center">
                  <span className="font-bold text-slate-900 dark:text-slate-100">Sisa Tagihan</span>
                  <span className="text-base font-extrabold text-sky-600 dark:text-sky-400">
                    {formatRupiah(invoice.remaining_amount ?? Math.max(0, invoice.total_amount - Number(invoice.paid_amount ?? 0)))}
                  </span>
                </div>
              </>
            )}
            {invoice.notes && (
              <div className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-[11.5px] text-slate-500 whitespace-pre-line border border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Catatan:</span>
                {invoice.notes}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Riwayat Pembayaran Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-5">
          <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <span>Riwayat Transaksi Pembayaran ({payments.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-400">
              Belum ada riwayat transaksi pembayaran untuk tagihan ini.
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
                        <PaymentStatusBadge status={p.status} />
                      </div>
                      <span className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                        {formatRupiah(p.paid_amount)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[12px] text-slate-500">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Tanggal Transaksi</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{p.payment_date}</span>
                      </div>
                      {p.bank_sender && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Pengirim</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {p.bank_sender} ({p.account_sender_name})
                          </span>
                        </div>
                      )}
                      {p.bank_account && (
                        <div>
                          <span className="text-slate-400 block text-[11px]">Rekening Bimbel</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {p.bank_account.bank_name} - {p.bank_account.account_number}
                          </span>
                        </div>
                      )}
                      {p.verified_by_user && (
                        <div className="col-span-full text-emerald-600 dark:text-emerald-400">
                          Diverifikasi oleh: {p.verified_by_user.name} ({p.verified_at})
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
                          <span>Lihat / Buka Lampiran Bukti Transfer</span>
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

      {/* Verify Modal */}
      <VerifyPaymentModal
        open={isVerifyOpen}
        onOpenChange={setIsVerifyOpen}
        invoice={invoice}
        onSuccess={refetch}
      />

      {/* Record Cash Modal */}
      <RecordCashModal
        open={isCashOpen}
        onOpenChange={setIsCashOpen}
        invoice={invoice}
        onSuccess={refetch}
      />

      {/* Record Transfer Modal */}
      <RecordTransferModal
        open={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        invoice={invoice}
        onSuccess={refetch}
      />
    </div>
  );
}
