import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  useCashFlows,
  useCashFlowSummary,
  useDeleteCashFlow,
  useCashFlowAccountsSummary,
} from "../hooks/useCashFlow";
import { CashFlowTable } from "../components/table/CashFlowTable";
import { CashFlowSummaryCards } from "../components/summary/CashFlowSummaryCards";
import { CashFlowDetailModal } from "../components/modal/CashFlowDetailModal";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { CashFlow } from "../types/cash-flow.types";
import {
  showConfirmation,
  showSuccessToast,
  showErrorToast,
  showErrorAlert,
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

export default function CashFlowAccountLedgerPage() {
  const { accountId = "all" } = useParams<{ accountId: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList =
    hasPermission("cash-flows.list") || hasPermission("cash-flows.menu");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  // Pagination & Filtering state
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [dateFilter, setDateFilter] = useState<string>("");

  // Detail Modal state
  const [detailItem, setDetailItem] = useState<CashFlow | null>(null);

  // Determine query bank account param
  const filterBankAccountId = useMemo(() => {
    if (accountId === "all") return undefined;
    return accountId;
  }, [accountId]);

  // Account details query (to show account header info)
  const { data: accountsSummaryResponse } = useCashFlowAccountsSummary(
    bimbelId ? { bimbel_id: bimbelId } : undefined
  );

  const currentAccount = useMemo(() => {
    if (accountId === "cash") {
      return accountsSummaryResponse?.data?.cash || null;
    }
    if (accountId === "all") {
      return null;
    }
    const accounts = accountsSummaryResponse?.data?.accounts || [];
    return accounts.find((a) => a.id === accountId) || null;
  }, [accountsSummaryResponse, accountId]);

  const pageTitle = useMemo(() => {
    if (accountId === "cash") return "Buku Kas Tunai";
    if (accountId === "all") return "Buku Kas Gabungan";
    if (currentAccount) return `Buku Kas ${currentAccount.bank_name}`;
    return "Buku Kas Rekening";
  }, [accountId, currentAccount]);

  usePageTitle(pageTitle);

  // Main cash flows query
  const {
    data: apiResponse,
    isLoading,
    refetch,
  } = useCashFlows({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
    bimbel_bank_account_id: filterBankAccountId,
    date: dateFilter || undefined,
  });

  // Summary for this specific account
  const { data: summaryResponse, isLoading: isLoadingSummary } =
    useCashFlowSummary({
      bimbel_bank_account_id: filterBankAccountId,
      bimbel_id: bimbelId,
    });

  const deleteMutation = useDeleteCashFlow();

  const cashFlowsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const summary = summaryResponse?.data;

  const handleOpenEdit = (item: CashFlow) => {
    if (item.reference_id || item.reference_type) {
      showErrorAlert(
        "Terkunci",
        "Transaksi ini tercatat otomatis dari pembayaran tagihan siswa dan tidak dapat diubah manual."
      );
      return;
    }
    navigate(`/administrasi/cash-flow/update/${item.id}`);
  };

  const handleOpenDetail = (item: CashFlow) => {
    setDetailItem(item);
  };

  const handleDelete = async (item: CashFlow) => {
    if (item.reference_id || item.reference_type) {
      showErrorAlert(
        "Terkunci",
        "Transaksi ini tercatat otomatis dari pembayaran tagihan siswa dan tidak dapat dihapus manual."
      );
      return;
    }

    const result = await showConfirmation(
      "Hapus Transaksi Kas",
      `Apakah Anda yakin ingin menghapus catatan transaksi "${item.description}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(item.id, {
        onSuccess: () => {
          showSuccessToast("Transaksi kas berhasil dihapus");
          refetch();
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response
                  ?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus transaksi kas.");
          showErrorToast(apiMessage || "Gagal menghapus transaksi kas");
        },
      });
    }
  };

  if (!canList) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk mengakses menu arus kas." />
    );
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Arus Kas Administrasi Bimbel"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}

      {/* Account Header with Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            to="/administrasi/cash-flow"
            title="Kembali ke Daftar Akun Bank"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {accountId === "cash"
                  ? "Buku Kas Tunai (Tanpa Rekening)"
                  : accountId === "all"
                  ? "Buku Kas Gabungan (Semua Rekening)"
                  : currentAccount
                  ? `${currentAccount.bank_name} - ${currentAccount.account_number}`
                  : "Buku Kas Rekening Bank"}
              </h1>
              {currentAccount && (
                <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  {currentAccount.account_holder_name}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {accountId === "all"
                ? "Daftar mutasi arus kas dari seluruh rekening bank dan kas tunai"
                : accountId === "cash"
                ? "Riwayat mutasi penerimaan dan pengeluaran kas tunai langsung"
                : `Riwayat mutasi penerimaan dan pengeluaran rekening ${currentAccount?.bank_name || ""}`}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Statistics for This Specific Account */}
      <CashFlowSummaryCards summary={summary} isLoading={isLoadingSummary} />

      {/* Main Table Filtered to This Account */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <CashFlowTable
          data={cashFlowsData}
          onView={handleOpenDetail}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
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
          dateFilter={dateFilter}
          onDateFilterChange={(val) => {
            setDateFilter(val);
            setPageIndex(0);
          }}
        />
      )}

      {/* Detail Modal */}
      <CashFlowDetailModal
        open={Boolean(detailItem)}
        onOpenChange={(open) => !open && setDetailItem(null)}
        item={detailItem}
      />
    </div>
  );
}
