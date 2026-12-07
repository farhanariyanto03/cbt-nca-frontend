import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  ArrowLeftRight,
  Building2,
  Search,
} from "lucide-react";
import {
  useCashFlowSummary,
  useCashFlowAccountsSummary,
} from "../hooks/useCashFlow";
import { CashFlowSummaryCards } from "../components/summary/CashFlowSummaryCards";
import { CashFlowAccountCard } from "../components/account/CashFlowAccountCard";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";
import {
  useAdminBimbelFilter,
  BimbelSelectionScreen,
  ActiveBimbelBanner,
} from "@/components/bimbel-filter";
import { Input } from "@/components/ui/input";

export default function CashFlowPage() {
  usePageTitle("Arus Kas & Buku Rekening Bank");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList =
    hasPermission("cash-flows.list") || hasPermission("cash-flows.menu");
  const canCreate = hasPermission("cash-flows.create");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  const [accountSearch, setAccountSearch] = useState("");

  // Queries
  const { data: summaryResponse, isLoading: isLoadingSummary } =
    useCashFlowSummary(bimbelId ? { bimbel_id: bimbelId } : undefined);

  const { data: accountsSummaryResponse, isLoading: isLoadingAccounts } =
    useCashFlowAccountsSummary(bimbelId ? { bimbel_id: bimbelId } : undefined);

  const summary = summaryResponse?.data;
  const accountsData = accountsSummaryResponse?.data?.accounts || [];

  // Filtered accounts based on search
  const filteredAccounts = useMemo(() => {
    if (!accountSearch.trim()) return accountsData;
    const q = accountSearch.toLowerCase().trim();
    return accountsData.filter(
      (acc) =>
        acc.bank_name.toLowerCase().includes(q) ||
        acc.account_number?.toLowerCase().includes(q) ||
        acc.account_holder_name.toLowerCase().includes(q)
    );
  }, [accountsData, accountSearch]);

  const handleOpenAccountLedger = (accountId: string) => {
    navigate(`/administrasi/cash-flow/account/${accountId}`);
  };

  const handleOpenCreate = () => {
    navigate("/administrasi/cash-flow/create");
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

      {/* Main Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/60">
            <ArrowLeftRight className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Arus Kas & Buku Rekening Bank
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih akun rekening atau kas tunai untuk melihat mutasi dan buku kas terperinci
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">

          {canCreate && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Catat Arus Kas</span>
            </button>
          )}
        </div>
      </div>

      {/* Overall Summary Statistics */}
      <CashFlowSummaryCards summary={summary} isLoading={isLoadingSummary} />

      {/* Bank Accounts Section */}
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Daftar Rekening Bank & Kas Tunai
            </h2>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
              {accountsData.length} Akun
            </span>
          </div>

          {/* Search Account */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={accountSearch}
              onChange={(e) => setAccountSearch(e.target.value)}
              placeholder="Cari nama bank, no rekening..."
              className="h-9 pl-9 text-xs rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        {isLoadingAccounts ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/50"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Bank & Cash Accounts Cards */}
            {filteredAccounts.map((account) => (
              <CashFlowAccountCard
                key={account.id}
                account={account}
                onOpenLedger={handleOpenAccountLedger}
              />
            ))}

            {filteredAccounts.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-12 text-center">
                <Building2 className="mx-auto h-8 w-8 text-slate-400" />
                <h3 className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Tidak ada rekening atau akun kas ditemukan
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Tambahkan rekening bank pada menu Administrasi &gt; Akun Bank
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
