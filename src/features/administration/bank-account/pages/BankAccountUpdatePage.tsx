import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Wallet } from "lucide-react";
import { useBankAccountById, useUpdateBankAccount } from "../hooks/useBankAccount";
import { BankAccountForm } from "../components/form/BankAccountForm";
import type { BankAccountFormValues } from "../schemas/bank-account.schema";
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

export default function BankAccountUpdatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("bank-accounts.update");

  const { data: response, isLoading } = useBankAccountById(id);
  const accountData = response?.data;

  usePageTitle(
    accountData
      ? `Ubah Akun Bank - ${accountData.bank_name}`
      : "Ubah Akun Bank"
  );

  const updateMutation = useUpdateBankAccount();

  const handleSubmit = (formData: BankAccountFormValues) => {
    if (!id) return;

    updateMutation.mutate(
      {
        id,
        payload: {
          type: formData.type || "transfer",
          bank_name: formData.bank_name,
          account_number: formData.type === "cash" && (!formData.account_number || !formData.account_number.trim()) ? null : formData.account_number,
          account_holder_name: formData.account_holder_name,
          is_active: formData.is_active,
          notes: formData.notes || null,
        },
      },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Akun Bank berhasil diperbarui.");
          showSuccessToast("Akun Bank berhasil diperbarui");
          navigate("/administrasi/bank-account");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui akun bank.");
          showErrorToast(apiMessage || "Gagal memperbarui akun bank");
        },
      }
    );
  };

  if (!canUpdate) {
    return <NoPermission description="Anda tidak memiliki izin untuk mengubah data akun bank." />;
  }

  if (isLoading) {
    return <FormSkeleton />;
  }

  if (!id || !accountData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Wallet className="h-12 w-12 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Data Akun Bank tidak ditemukan.
        </p>
        <Link
          to="/administrasi/bank-account"
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/administrasi/bank-account"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Ubah Akun Bank
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui data rekening {accountData.bank_name} ({accountData.account_number})
          </p>
        </div>
      </div>

      {/* Form Component */}
      <BankAccountForm
        initialData={accountData}
        onSubmit={handleSubmit}
        isPending={updateMutation.isPending}
        isEditMode={true}
        backUrl="/administrasi/bank-account"
      />
    </div>
  );
}
