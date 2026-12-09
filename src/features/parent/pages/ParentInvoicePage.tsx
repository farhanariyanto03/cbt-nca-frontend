import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Receipt,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Calendar,
  ArrowUpRight,
  CreditCard,
  XCircle,
  Users,
  UserCheck,
} from "lucide-react";
import { useInvoices, useInvoiceStats } from "@/features/administration/invoice/hooks/useInvoices";
import type { Invoice, Payment } from "@/features/administration/invoice/types/invoice.types";
import { StudentPaymentModal } from "@/features/student/components/invoice/StudentPaymentModal";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/auth.store";

type FilterTab = "all" | "unpaid" | "pending" | "paid";

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

const formatDateTime = (dateString?: string | null) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "paid":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 px-2.5 py-0.5 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="h-3 w-3" />
          Lunas
        </span>
      );
    case "pending":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 px-2.5 py-0.5 text-[11px] font-semibold border border-amber-200 dark:border-amber-800">
          <Clock className="h-3 w-3 animate-pulse" />
          Menunggu Verifikasi
        </span>
      );
    case "overdue":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 px-2.5 py-0.5 text-[11px] font-semibold border border-rose-200 dark:border-rose-800">
          <AlertCircle className="h-3 w-3" />
          Terlambat
        </span>
      );
    case "unpaid":
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-semibold border border-slate-200 dark:border-slate-700">
          <AlertCircle className="h-3 w-3" />
          Belum Lunas
        </span>
      );
  }
};

export default function ParentInvoicePage() {
  usePageTitle("Tagihan & SPP Anak");
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const children = user?.profile?.students ?? [];

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const { data: invoicesResponse, isLoading, refetch } = useInvoices({
    all: true,
    profile_id: selectedStudentId || undefined,
  });
  const { data: statsData, refetch: refetchStats } = useInvoiceStats();

  const allInvoices: Invoice[] = invoicesResponse?.data ?? [];

  const filteredInvoices = useMemo(() => {
    return allInvoices.filter((inv) => {
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "unpaid" && (inv.status === "unpaid" || inv.status === "overdue")) ||
        inv.status === activeTab;

      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        inv.invoice_number.toLowerCase().includes(q) ||
        (inv.billing_period && inv.billing_period.toLowerCase().includes(q)) ||
        (inv.notes && inv.notes.toLowerCase().includes(q)) ||
        (inv.profile?.name && inv.profile.name.toLowerCase().includes(q));

      return matchesTab && matchesSearch;
    });
  }, [allInvoices, activeTab, searchQuery]);

  // Compute child-specific KPIs when filtering by a child, otherwise use backend stats
  const kpi = useMemo(() => {
    const stats = statsData?.data;
    if (!selectedStudentId && stats) {
      return {
        unpaidAmount: Number(stats.total_amount_unpaid || 0),
        unpaidCount: Number(stats.unpaid_count || 0) + Number(stats.overdue_count || 0),
        pendingAmount: Number(stats.total_amount_pending || 0),
        pendingCount: Number(stats.pending_count || 0),
        paidAmount: Number(stats.total_amount_paid || 0),
        paidCount: Number(stats.paid_count || 0),
      };
    }

    return allInvoices.reduce(
      (acc, inv) => {
        const amt = Number(inv.total_amount || 0);
        if (inv.status === "unpaid" || inv.status === "overdue") {
          acc.unpaidAmount += amt;
          acc.unpaidCount += 1;
        } else if (inv.status === "pending") {
          acc.pendingAmount += amt;
          acc.pendingCount += 1;
        } else if (inv.status === "paid") {
          acc.paidAmount += amt;
          acc.paidCount += 1;
        }
        return acc;
      },
      {
        unpaidAmount: 0,
        unpaidCount: 0,
        pendingAmount: 0,
        pendingCount: 0,
        paidAmount: 0,
        paidCount: 0,
      }
    );
  }, [selectedStudentId, statsData, allInvoices]);

  const handleSuccess = () => {
    refetch();
    refetchStats();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-20 lg:pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Tagihan & Pembayaran SPP Anak
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pantau status tagihan bimbel dan kirim bukti pembayaran putra-putri Anda.
          </p>
        </div>
      </div>

      {/* Child Filter Pills */}
      {children.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <Users className="h-3.5 w-3.5" />
            Filter Anak:
          </span>
          <button
            type="button"
            onClick={() => setSelectedStudentId("")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
              selectedStudentId === ""
                ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            Semua Anak ({children.length})
          </button>
          {children.map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => setSelectedStudentId(child.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                selectedStudentId === child.id
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Unpaid */}
        <div className="relative overflow-hidden rounded-2xl border border-rose-200/70 dark:border-rose-900/50 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Tagihan Belum Lunas
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatRupiah(kpi.unpaidAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {kpi.unpaidCount} tagihan menunggu pembayaran
          </p>
        </div>

        {/* Card 2: Pending Verification */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-200/70 dark:border-amber-900/50 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Menunggu Verifikasi
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatRupiah(kpi.pendingAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {kpi.pendingCount} pembayaran sedang diperiksa admin
          </p>
        </div>

        {/* Card 3: Total Paid */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200/70 dark:border-emerald-900/50 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Total Sudah Dibayar
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatRupiah(kpi.paidAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {kpi.paidCount} tagihan berhasil dilunasi
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 p-1 w-full sm:w-fit overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("all")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Semua ({allInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab("unpaid")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "unpaid"
                ? "bg-white text-rose-700 shadow-xs dark:bg-slate-900 dark:text-rose-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Perlu Dibayar
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "pending"
                ? "bg-white text-amber-700 shadow-xs dark:bg-slate-900 dark:text-amber-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Menunggu Verifikasi
          </button>
          <button
            onClick={() => setActiveTab("paid")}
            className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "paid"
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
            placeholder="Cari tagihan atau nama anak..."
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
                        {inv.profile?.name && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 px-2 py-0.5 text-[11px] font-semibold border border-indigo-200/80 dark:border-indigo-800/80">
                            <UserCheck className="h-3 w-3" />
                            {inv.profile.name}
                          </span>
                        )}
                        {inv.billing_period && (
                          <span className="inline-flex items-center rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 px-2 py-0.5 text-[11px] font-medium">
                            {inv.billing_period}
                          </span>
                        )}
                        {getStatusBadge(inv.status)}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Terbit: {formatDate(inv.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                          Jatuh Tempo: {formatDate(inv.due_date)}
                        </span>
                      </div>

                      {inv.notes && (
                        <p className="text-xs text-slate-400 pt-0.5 line-clamp-1">
                          {inv.notes}
                        </p>
                      )}

                      {/* Rejection warning banner if payment was rejected */}
                      {isUnpaid && rejectedPayment && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-2.5 py-1 text-[11px] text-rose-700 dark:text-rose-300">
                          <XCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Bukti pembayaran ditolak:{" "}
                            <strong>{rejectedPayment.rejection_reason || "Silakan upload ulang"}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Amount & Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                    <div className="text-left lg:text-right">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Total Tagihan
                      </span>
                      <p className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {formatRupiah(inv.total_amount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => navigate(`/parent/invoices/detail/${inv.id}`)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      >
                        Detail
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      {isUnpaid && (
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(inv)}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Bayar Sekarang
                        </button>
                      )}

                      {isPending && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <Clock className="h-3.5 w-3.5" />
                          Verifikasi Admin
                        </span>
                      )}

                      {isPaid && inv.paid_at && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Lunas ({formatDateTime(inv.paid_at).split(",")[0]})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Modal */}
      {selectedInvoice && (
        <StudentPaymentModal
          invoice={selectedInvoice}
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
