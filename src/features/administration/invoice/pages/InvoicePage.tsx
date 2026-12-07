import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useInvoices, useInvoiceStats, useDeleteInvoice } from "../hooks/useInvoices";
import { InvoiceTable } from "../components/table/InvoiceTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Invoice, InvoiceStatus } from "../types/invoice.types";
import {
  showConfirmation,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useDebounce } from "@/hooks/useDebounce";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";
import {
  useAdminBimbelFilter,
  BimbelSelectionScreen,
  ActiveBimbelBanner,
} from "@/components/bimbel-filter";
import { VerifyPaymentModal } from "../components/modal/VerifyPaymentModal";
import { RecordCashModal } from "../components/modal/RecordCashModal";
import { RecordTransferModal } from "../components/modal/RecordTransferModal";

export default function InvoicePage() {
  usePageTitle("Tagihan & Pembayaran");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("invoices.list") || hasPermission("invoices.menu");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  // Query & Pagination states
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all");
  const [billingPeriodFilter, setBillingPeriodFilter] = useState<string>("");

  // Modals state (Verifikasi, Catat Tunai, & Catat Transfer)
  const [verifyInvoice, setVerifyInvoice] = useState<Invoice | null>(null);
  const [cashInvoice, setCashInvoice] = useState<Invoice | null>(null);
  const [transferInvoice, setTransferInvoice] = useState<Invoice | null>(null);

  // Queries
  const { data: apiResponse, isLoading, refetch } = useInvoices({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
    status: statusFilter !== "all" ? statusFilter : undefined,
    billing_period: billingPeriodFilter || undefined,
  });

  const { data: statsResponse } = useInvoiceStats(billingPeriodFilter || undefined);

  const deleteMutation = useDeleteInvoice();

  const invoicesData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const stats = statsResponse?.data;

  // Handlers
  const handleOpenDetail = (inv: Invoice) => {
    navigate(`/administrasi/invoices/detail/${inv.id}`);
  };

  const handleOpenVerify = (inv: Invoice) => {
    setVerifyInvoice(inv);
  };

  const handleOpenCash = (inv: Invoice) => {
    setCashInvoice(inv);
  };

  const handleOpenTransfer = (inv: Invoice) => {
    setTransferInvoice(inv);
  };

  const handleOpenEdit = (inv: Invoice) => {
    navigate(`/administrasi/invoices/update/${inv.id}`);
  };

  const handleOpenCreate = () => {
    navigate("/administrasi/invoices/create");
  };

  const handleOpenGenerate = () => {
    navigate("/administrasi/invoices/generate");
  };

  const handleDelete = async (inv: Invoice) => {
    const studentName = inv.profile?.name || inv.student?.name || "Siswa";
    const result = await showConfirmation(
      "Hapus Tagihan",
      `Apakah Anda yakin ingin menghapus tagihan nomor "${inv.invoice_number}" (${studentName})? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(inv.id, {
        onSuccess: () => {
          showSuccessToast(`Tagihan "${inv.invoice_number}" berhasil dihapus`);
          refetch();
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus tagihan.");
          showErrorToast(apiMessage || "Gagal menghapus tagihan");
        },
      });
    }
  };

  if (!canList) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk melihat daftar tagihan." />
    );
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Tagihan Administrasi Bimbel"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}

      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <InvoiceTable
          data={invoicesData}
          stats={stats}
          onView={handleOpenDetail}
          onVerify={handleOpenVerify}
          onRecordCash={handleOpenCash}
          onRecordTransfer={handleOpenTransfer}
          onDelete={handleDelete}
          onEdit={handleOpenEdit}
          onCreate={handleOpenCreate}
          onGenerateMonthly={handleOpenGenerate}
          pageIndex={pageIndex}
          onPageChange={setPageIndex}
          pageSize={pageSize}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPageIndex(0);
          }}
          meta={apiResponse?.meta}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPageIndex(0);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPageIndex(0);
          }}
          billingPeriodFilter={billingPeriodFilter}
          onBillingPeriodFilterChange={(val) => {
            setBillingPeriodFilter(val);
            setPageIndex(0);
          }}
        />
      )}

      {/* Verification, Cash, & Transfer Payment Modals */}
      <VerifyPaymentModal
        open={Boolean(verifyInvoice)}
        onOpenChange={(open) => !open && setVerifyInvoice(null)}
        invoice={verifyInvoice}
        onSuccess={refetch}
      />

      <RecordCashModal
        open={Boolean(cashInvoice)}
        onOpenChange={(open) => !open && setCashInvoice(null)}
        invoice={cashInvoice}
        onSuccess={refetch}
      />

      <RecordTransferModal
        open={Boolean(transferInvoice)}
        onOpenChange={(open) => !open && setTransferInvoice(null)}
        invoice={transferInvoice}
        onSuccess={refetch}
      />
    </div>
  );
}
