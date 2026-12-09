import { useMemo } from "react";
import {
  Plus,
  Receipt,
  CheckCircle2,
  Clock,
  AlertCircle,
  Filter,
  Wallet,
} from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Invoice, InvoiceStats, InvoiceStatus } from "../../types/invoice.types";
import { getInvoiceColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";
import { MonthPicker } from "@/components/ui/month-picker";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
} from "@/components/ui/combobox";

interface InvoiceTableProps {
  data: Invoice[];
  stats?: InvoiceStats;
  onView: (invoice: Invoice) => void;
  onRowClick?: (invoice: Invoice) => void;
  onVerify: (invoice: Invoice) => void;
  onRecordCash: (invoice: Invoice) => void;
  onRecordTransfer?: (invoice: Invoice) => void;
  onDelete: (invoice: Invoice) => void;
  onEdit?: (invoice: Invoice) => void;
  onCreate?: () => void;
  onGenerateMonthly?: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
  statusFilter?: InvoiceStatus | "all";
  onStatusFilterChange?: (status: InvoiceStatus | "all") => void;
  billingPeriodFilter?: string;
  onBillingPeriodFilterChange?: (period: string) => void;
}

const formatRupiah = (val: number = 0) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val);
};

export function InvoiceTable({
  data,
  stats,
  onView,
  onVerify,
  onRecordCash,
  onRecordTransfer,
  onDelete,
  onEdit,
  onCreate,
  onGenerateMonthly,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  billingPeriodFilter = "",
  onBillingPeriodFilterChange,
}: InvoiceTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("invoices.create");
  const canGenerate = hasPermission("invoices.generate") || hasPermission("invoices.create");

  const columns = useMemo(
    () => getInvoiceColumns(onView, onVerify, onRecordCash, onDelete, onEdit, onRecordTransfer),
    [onView, onVerify, onRecordCash, onDelete, onEdit, onRecordTransfer]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Billed */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Tagihan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Receipt className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {formatRupiah(stats.total_amount_billed)}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {stats.total_invoices} berkas tagihan terbit
              </p>
            </div>
          </div>

          {/* Unpaid */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Belum Bayar
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertCircle className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {formatRupiah(stats.total_amount_unpaid)}
              </div>
              <p className="mt-1 text-xs text-rose-500 font-medium">
                {stats.unpaid_count + (stats.overdue_count || 0)} siswa belum melunasi
              </p>
            </div>
          </div>

          {/* Pending Verification */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Perlu Verifikasi
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Clock className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {formatRupiah(stats.total_amount_pending)}
              </div>
              <p className="mt-1 text-xs text-amber-500 font-medium">
                {stats.pending_count} bukti transfer menunggu
              </p>
            </div>
          </div>

          {/* Paid */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Total Lunas
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                {formatRupiah(stats.total_amount_paid)}
              </div>
              <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {stats.paid_count} tagihan telah lunas
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Table Card */}
      <Card
        id="invoice-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <Receipt className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Manajemen Tagihan Siswa
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola penerbitan tagihan SPP, verifikasi bukti transfer, dan pencatatan pembayaran tunai
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canGenerate && onGenerateMonthly && (
                  <button
                    type="button"
                    onClick={onGenerateMonthly}
                    className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-2.5 text-[13px] font-semibold text-indigo-700 dark:text-indigo-300 shadow-2xs transition-all hover:bg-indigo-100 active:scale-[0.98] cursor-pointer"
                  >
                    <Wallet className="h-4 w-4" />
                    <span>Generate Tagihan Bulanan</span>
                  </button>
                )}

                {canCreate && onCreate && (
                  <button
                    type="button"
                    onClick={onCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Buat Tagihan</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1">
                <SearchInput
                  autoFocus
                  value={search}
                  onChange={onSearchChange}
                  placeholder="Cari no invoice, nama siswa, keterangan..."
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400 shrink-0" />
                <div className="w-48">
                  <Combobox<{ value: InvoiceStatus | "all"; label: string }>
                    items={[
                      { value: "all", label: "Semua Status" },
                      { value: "unpaid", label: "Belum Bayar" },
                      { value: "pending", label: "Menunggu Verifikasi" },
                      { value: "paid", label: "Lunas" },
                      { value: "overdue", label: "Jatuh Tempo" },
                      { value: "cancelled", label: "Dibatalkan" },
                    ]}
                    value={
                      [
                        { value: "all" as const, label: "Semua Status" },
                        { value: "unpaid" as const, label: "Belum Bayar" },
                        { value: "pending" as const, label: "Menunggu Verifikasi" },
                        { value: "paid" as const, label: "Lunas" },
                        { value: "overdue" as const, label: "Jatuh Tempo" },
                        { value: "cancelled" as const, label: "Dibatalkan" },
                      ].find((o) => o.value === statusFilter) ?? {
                        value: "all" as const,
                        label: "Semua Status",
                      }
                    }
                    onValueChange={(item) =>
                      onStatusFilterChange?.(item?.value ?? "all")
                    }
                    itemToStringLabel={(item) => item?.label ?? ""}
                    itemToStringValue={(item) => item?.value ?? ""}
                  >
                    <ComboboxInput
                      placeholder="Semua Status"
                      showClear={statusFilter !== "all"}
                    />
                    <ComboboxContent>
                      <ComboboxList>
                        <ComboboxEmpty>Status tidak ditemukan.</ComboboxEmpty>
                        {[
                          { value: "all" as const, label: "Semua Status" },
                          { value: "unpaid" as const, label: "Belum Bayar" },
                          { value: "pending" as const, label: "Menunggu Verifikasi" },
                          { value: "paid" as const, label: "Lunas" },
                          { value: "overdue" as const, label: "Jatuh Tempo" },
                          { value: "cancelled" as const, label: "Dibatalkan" },
                        ].map((opt) => (
                          <ComboboxItem key={opt.value} value={opt}>
                            {opt.label}
                          </ComboboxItem>
                        ))}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </div>

                {/* Billing Period Filter */}
                <MonthPicker
                  value={billingPeriodFilter}
                  onChange={(val) => onBillingPeriodFilterChange?.(val)}
                  placeholder="Semua Periode"
                  clearable
                  className="w-44"
                />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={data}
            serverSide={true}
            pageIndex={pageIndex}
            pageSize={pageSize}
            meta={meta}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            onRowClick={onView}
          />
        </CardContent>
      </Card>
    </div>
  );
}
