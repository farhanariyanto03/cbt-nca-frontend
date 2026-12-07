import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Receipt,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ChevronRight,
  ShieldCheck,
  Search,
  XCircle,
} from "lucide-react";
import { useInvoices, useInvoiceStats } from "@/features/administration/invoice/hooks/useInvoices";
import type { Invoice, Payment } from "@/features/administration/invoice/types/invoice.types";
import { StudentPaymentModal } from "../components/invoice/StudentPaymentModal";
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

export default function StudentInvoicePage() {
  usePageTitle("Tagihan Saya");
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<"all" | "unpaid" | "pending" | "paid">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);

  // Queries
  const { data: apiResponse, isLoading, refetch } = useInvoices({
    all: true,
  });
  const { data: statsResponse } = useInvoiceStats();

  const allInvoices: Invoice[] = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const stats = statsResponse?.data;

  // Filter invoices based on tab and search
  const filteredInvoices: Invoice[] = useMemo(() => {
    return allInvoices.filter((inv: Invoice) => {
      // Tab filter
      if (activeTab === "unpaid") {
        if (inv.status !== "unpaid" && inv.status !== "overdue") return false;
      } else if (activeTab === "pending") {
        if (inv.status !== "pending") return false;
      } else if (activeTab === "paid") {
        if (inv.status !== "paid") return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNumber = inv.invoice_number?.toLowerCase().includes(q);
        const matchTitle = inv.title?.toLowerCase().includes(q);
        const matchPeriod = inv.billing_period?.toLowerCase().includes(q);
        if (!matchNumber && !matchTitle && !matchPeriod) return false;
      }

      return true;
    });
  }, [allInvoices, activeTab, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border bg-linear-to-r from-blue-600 via-indigo-600 to-blue-800 p-6 sm:p-8 text-white shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs text-blue-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Sistem Pembayaran Resmi CBT Bimbel</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tagihan & Pembayaran Saya
            </h1>
            <p className="max-w-xl text-xs sm:text-sm text-blue-100 leading-relaxed">
              Pantau status tagihan SPP bulanan, lakukan pembayaran lewat transfer bank, dan periksa konfirmasi verifikasi secara langsung.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md p-4 text-center border border-white/10 min-w-[130px]">
              <span className="block text-[11px] font-medium text-blue-200 uppercase tracking-wider">
                Total Tagihan
              </span>
              <span className="text-2xl font-black text-white">
                {allInvoices.length}
              </span>
            </div>
          </div>
        </div>

        {/* Decorative backdrop blobs */}
        <div className="absolute -top-12 -right-12 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Belum Bayar */}
        <div
          onClick={() => setActiveTab("unpaid")}
          className={`cursor-pointer rounded-2xl border p-4.5 transition-all shadow-xs ${activeTab === "unpaid"
              ? "border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/50 dark:bg-rose-950/20"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Perlu Dibayar
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {formatRupiah(stats?.total_amount_unpaid || 0)}
            </div>
            <p className="mt-1 text-xs text-rose-500 font-medium">
              {(stats?.unpaid_count || 0) + (stats?.overdue_count || 0)} tagihan belum lunas
            </p>
          </div>
        </div>

        {/* Menunggu Verifikasi */}
        <div
          onClick={() => setActiveTab("pending")}
          className={`cursor-pointer rounded-2xl border p-4.5 transition-all shadow-xs ${activeTab === "pending"
              ? "border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Menunggu Verifikasi
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {formatRupiah(stats?.total_amount_pending || 0)}
            </div>
            <p className="mt-1 text-xs text-amber-500 font-medium">
              {stats?.pending_count || 0} bukti transfer menunggu disetujui
            </p>
          </div>
        </div>

        {/* Lunas */}
        <div
          onClick={() => setActiveTab("paid")}
          className={`cursor-pointer rounded-2xl border p-4.5 transition-all shadow-xs ${activeTab === "paid"
              ? "border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20"
              : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Tagihan Lunas
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {formatRupiah(stats?.total_amount_paid || 0)}
            </div>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {stats?.paid_count || 0} tagihan telah lunas
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex w-full sm:w-auto overflow-x-auto no-scrollbar rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
          <button
            onClick={() => setActiveTab("all")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeTab === "all"
                ? "bg-white text-blue-700 shadow-xs dark:bg-slate-900 dark:text-blue-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            Semua ({allInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab("unpaid")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeTab === "unpaid"
                ? "bg-white text-rose-700 shadow-xs dark:bg-slate-900 dark:text-rose-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            Perlu Dibayar
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeTab === "pending"
                ? "bg-white text-amber-700 shadow-xs dark:bg-slate-900 dark:text-amber-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            Menunggu Verifikasi
          </button>
          <button
            onClick={() => setActiveTab("paid")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${activeTab === "paid"
                ? "bg-white text-emerald-700 shadow-xs dark:bg-slate-900 dark:text-emerald-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
          >
            Lunas
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari tagihan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Invoice List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse"
            />
          ))}
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 mb-4">
            <Receipt className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Tidak Ada Tagihan
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
            Tidak ditemukan data tagihan untuk kategori ini. Tagihan baru akan muncul saat diterbitkan oleh bimbel.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInvoices.map((inv: Invoice) => {
            const isUnpaid = inv.status === "unpaid" || inv.status === "overdue";
            const isPending = inv.status === "pending";
            const isPaid = inv.status === "paid";

            // Check if there was a rejected payment on this invoice
            const rejectedPayment = inv.payments?.find((p: Payment) => p.status === "rejected");

            return (
              <div
                key={inv.id}
                className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left Column: Details */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                      <Receipt className="h-6 w-6" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                          {inv.invoice_number}
                        </span>
                        {inv.billing_period && (
                          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Periode {inv.billing_period}
                          </span>
                        )}
                        {inv.program?.name && (
                          <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
                            {inv.program.name}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {inv.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-400 pt-1.5">
                        {inv.created_at && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-blue-500" />
                            <span>
                              Diterbitkan:{" "}
                              <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                                {formatDateTime(inv.created_at)}
                              </strong>
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            Jatuh Tempo:{" "}
                            <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                              {formatDate(inv.due_date)}
                            </strong>
                          </span>
                        </div>

                        {inv.paid_at && (
                          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              Lunas pada:{" "}
                              <strong>{formatDateTime(inv.paid_at)}</strong>
                            </span>
                          </div>
                        )}

                        {isPending && (inv.payments?.[0]?.created_at || inv.updated_at) && (
                          <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                            <Clock className="h-3.5 w-3.5 animate-pulse" />
                            <span>
                              Bukti Dikirim:{" "}
                              <strong>
                                {formatDateTime(inv.payments?.[0]?.created_at || inv.updated_at)}
                              </strong>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Amount & Action */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 dark:border-slate-800 gap-3.5">
                    <div className="flex items-center justify-between sm:block text-left lg:text-right">
                      <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                        Total Tagihan
                      </span>
                      <div>
                        <span className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                          {formatRupiah(inv.total_amount)}
                        </span>
                        {inv.discount > 0 && (
                          <span className="block text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                            Diskon {formatRupiah(inv.discount)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => navigate(`/student/invoices/detail/${inv.id}`)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                      >
                        Rincian
                      </button>

                      {isUnpaid && (
                        <button
                          type="button"
                          onClick={() => setSelectedInvoiceForPayment(inv)}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 sm:px-5 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer active:scale-95"
                        >
                          <CreditCard className="h-3.5 w-3.5 shrink-0" />
                          <span>Bayar Sekarang</span>
                        </button>
                      )}

                      {isPending && (
                        <span className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5 animate-pulse shrink-0" />
                          <span>Menunggu Verifikasi</span>
                        </span>
                      )}

                      {isPaid && (
                        <span className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Lunas</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rejected notice alert if student previous proof was rejected */}
                {rejectedPayment && isUnpaid && (
                  <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-300">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                      <div>
                        <span className="font-bold">Pembayaran sebelumnya ditolak: </span>
                        <span>{rejectedPayment.rejection_reason || "Bukti pembayaran tidak sesuai"}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedInvoiceForPayment(inv)}
                      className="inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 w-full sm:w-auto rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 transition cursor-pointer"
                    >
                      <span>Upload Ulang Bukti</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Proof Modal */}
      <StudentPaymentModal
        open={Boolean(selectedInvoiceForPayment)}
        onOpenChange={(open) => !open && setSelectedInvoiceForPayment(null)}
        invoice={selectedInvoiceForPayment}
        onSuccess={refetch}
      />
    </div>
  );
}
