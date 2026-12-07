import { useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { useCashFlow, useUpdateCashFlow } from "../hooks/useCashFlow";
import { useBankAccounts } from "@/features/administration/bank-account/hooks/useBankAccount";
import { CashFlowForm } from "../components/form/CashFlowForm";
import type { CashFlowFormValues } from "../schemas/cash-flow.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function CashFlowUpdatePage() {
  usePageTitle("Edit Transaksi Kas");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canEdit = hasPermission("cash-flows.update");

  const { data: apiResponse, isLoading, error } = useCashFlow(id);
  const updateMutation = useUpdateCashFlow();

  const cashFlow = apiResponse?.data;
  const isLocked = Boolean(cashFlow?.reference_id || cashFlow?.reference_type);

  const { data: bankAccountsResponse } = useBankAccounts({
    is_active: 1,
    all: true,
    ...(cashFlow?.bimbel_id ? { bimbel_id: cashFlow.bimbel_id } : {}),
  });

  const bankAccounts = useMemo(() => {
    if (bankAccountsResponse?.data && Array.isArray(bankAccountsResponse.data)) {
      return bankAccountsResponse.data;
    }
    return [];
  }, [bankAccountsResponse]);

  const handleSubmit = (formData: CashFlowFormValues) => {
    if (!id) return;

    if (isLocked) {
      showErrorAlert(
        "Terkunci",
        "Transaksi ini terkunci karena dibuat otomatis dari pembayaran tagihan siswa."
      );
      return;
    }

    updateMutation.mutate(
      {
        id,
        payload: {
          bimbel_bank_account_id: formData.bimbel_bank_account_id || null,
          type: formData.type,
          category: formData.category,
          amount: formData.amount,
          transaction_date: formData.transaction_date || null,
          description: formData.description,
          notes: formData.notes || null,
          proof_file: formData.proof_file || null,
        },
      },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Perubahan transaksi arus kas berhasil disimpan.");
          showSuccessToast("Transaksi kas berhasil diperbarui");
          navigate("/administrasi/cash-flow");
        },
        onError: (err: unknown) => {
          const apiMessage =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui transaksi arus kas.");
          showErrorToast(apiMessage || "Gagal memperbarui transaksi");
        },
      }
    );
  };

  if (!canEdit) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk mengedit transaksi arus kas." />
    );
  }

  if (isLoading) {
    return <FormSkeleton />;
  }

  if (error || !cashFlow) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <p className="text-sm font-semibold text-rose-500">
          Data transaksi kas tidak ditemukan atau telah dihapus.
        </p>
        <Link
          to="/administrasi/cash-flow"
          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Kembali ke Buku Kas
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/administrasi/cash-flow"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Edit Transaksi Kas
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui data mutasi kas masuk atau pengeluaran operasional
          </p>
        </div>
      </div>

      {/* Lock banner if auto-generated */}
      {isLocked && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs text-amber-900 dark:text-amber-200">
          <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <span className="font-bold">Transaksi Terkunci (Read-Only)</span>
            <p className="text-[11.5px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
              Transaksi ini tercatat otomatis melalui pembayaran invoice tagihan siswa dan tidak dapat diubah secara manual dari buku kas.
            </p>
          </div>
        </div>
      )}

      {/* Form Component */}
      <fieldset disabled={isLocked} className="contents">
        <CashFlowForm
          initialData={cashFlow}
          onSubmit={handleSubmit}
          isPending={updateMutation.isPending}
          isEditMode={true}
          backUrl="/administrasi/cash-flow"
          bankAccounts={bankAccounts}
        />
      </fieldset>
    </div>
  );
}
