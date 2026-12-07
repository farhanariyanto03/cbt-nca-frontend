import { useMemo } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateCashFlow } from "../hooks/useCashFlow";
import { useBankAccounts } from "@/features/administration/bank-account/hooks/useBankAccount";
import { CashFlowForm } from "../components/form/CashFlowForm";
import type { CashFlowFormValues } from "../schemas/cash-flow.schema";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAdminBimbelFilter } from "@/components/bimbel-filter";

export default function CashFlowCreatePage() {
  usePageTitle("Catat Arus Kas Baru");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedBankId = searchParams.get("bank_account_id") || undefined;

  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("cash-flows.create");

  const { bimbelId } = useAdminBimbelFilter();

  const { data: bankAccountsResponse } = useBankAccounts({
    is_active: 1,
    all: true,
    ...(bimbelId ? { bimbel_id: bimbelId } : {}),
  });

  const bankAccounts = useMemo(() => {
    if (bankAccountsResponse?.data && Array.isArray(bankAccountsResponse.data)) {
      return bankAccountsResponse.data;
    }
    return [];
  }, [bankAccountsResponse]);

  const createMutation = useCreateCashFlow();

  const backUrl = preselectedBankId
    ? `/administrasi/cash-flow/account/${preselectedBankId}`
    : "/administrasi/cash-flow";

  const handleSubmit = (formData: CashFlowFormValues) => {
    createMutation.mutate(
      {
        bimbel_id: bimbelId || undefined,
        bimbel_bank_account_id: formData.bimbel_bank_account_id || null,
        type: formData.type,
        category: formData.category,
        amount: formData.amount,
        transaction_date: formData.transaction_date || null,
        description: formData.description,
        notes: formData.notes || null,
        proof_file: formData.proof_file || null,
      },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Catatan transaksi arus kas berhasil disimpan.");
          showSuccessToast("Transaksi arus kas berhasil dicatat");
          navigate(backUrl);
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal mencatat transaksi arus kas.");
          showErrorToast(apiMessage || "Gagal mencatat transaksi kas");
        },
      }
    );
  };

  if (!canCreate) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk mencatat transaksi arus kas baru." />
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Tambah Arus Kas
          </h1>
          <p className="text-[13px] text-slate-400">
            Catat mutasi arus kas masuk atau pengeluaran operasional bimbel
          </p>
        </div>
      </div>

      {/* Form Component */}
      <CashFlowForm
        onSubmit={handleSubmit}
        isPending={createMutation.isPending}
        isEditMode={false}
        backUrl={backUrl}
        bankAccounts={bankAccounts}
        defaultBankAccountId={preselectedBankId}
      />
    </div>
  );
}
