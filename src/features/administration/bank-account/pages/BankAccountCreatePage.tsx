import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateBankAccount } from "../hooks/useBankAccount";
import { BankAccountForm } from "../components/form/BankAccountForm";
import type { BankAccountFormValues } from "../schemas/bank-account.schema";
import {
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function BankAccountCreatePage() {
  usePageTitle("Tambah Akun Bank");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("bank-accounts.create");

  const createMutation = useCreateBankAccount();

  const handleSubmit = (formData: BankAccountFormValues) => {
    createMutation.mutate(
      {
        type: formData.type || "transfer",
        bank_name: formData.bank_name,
        account_number: formData.type === "cash" && (!formData.account_number || !formData.account_number.trim()) ? null : formData.account_number,
        account_holder_name: formData.account_holder_name,
        is_active: formData.is_active,
        notes: formData.notes || null,
      },
      {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", "Akun Bank baru berhasil ditambahkan.");
          showSuccessToast("Akun Bank berhasil ditambahkan");
          navigate("/administrasi/bank-account");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menambahkan akun bank.");
          showErrorToast(apiMessage || "Gagal menambahkan akun bank");
        },
      }
    );
  };

  if (!canCreate) {
    return <NoPermission description="Anda tidak memiliki izin untuk menambahkan akun bank baru." />;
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
            Tambah Akun Bank
          </h1>
          <p className="text-[13px] text-slate-400">
            Tambahkan rekening bank baru untuk operasional penerimaan pembayaran bimbel
          </p>
        </div>
      </div>

      {/* Form Component */}
      <BankAccountForm
        onSubmit={handleSubmit}
        isPending={createMutation.isPending}
        isEditMode={false}
        backUrl="/administrasi/bank-account"
      />
    </div>
  );
}
