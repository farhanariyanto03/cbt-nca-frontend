import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCreateInvoice } from "../hooks/useInvoices";
import { InvoiceForm } from "../components/form/InvoiceForm";
import type { InvoiceFormValues } from "../schemas/invoice.schema";
import {
  showConfirmation,
  showErrorAlert,
} from "@/components/ui/sweet-alert";
import { showSuccessToast, showErrorToast } from "@/components/ui/toast";
import { useHasPermission } from "@/hooks/useHasPermission";
import NotAuthorized from "@/features/NotAuthorized";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function InvoiceCreatePage() {
  usePageTitle("Buat Tagihan Baru");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("invoices.create");

  const createMutation = useCreateInvoice();

  const handleSubmit = async (formData: InvoiceFormValues) => {
    const confirm = await showConfirmation(
      "Konfirmasi Terbitkan Tagihan",
      "Apakah Anda yakin ingin menerbitkan tagihan ini?",
      "Ya, Terbitkan",
      "Batal"
    );
    if (!confirm.isConfirmed) return;

    createMutation.mutate(
      {
        profile_id: formData.profile_id,
        program_id: formData.program_id || null,
        title: formData.title,
        billing_period: formData.billing_period || null,
        period_months: formData.period_months || 1,
        installment_count: formData.installment_count || null,
        amount: formData.amount,
        discount: formData.discount || 0,
        due_date: formData.due_date,
        notes: formData.notes || null,
      },
      {
        onSuccess: (res) => {
          showSuccessToast(`Tagihan nomor "${res.data?.invoice_number || ""}" berhasil diterbitkan`);
          navigate("/administrasi/invoices");
        },
        onError: (error: unknown) => {
          const axiosErr = error as {
            response?: {
              data?: {
                message?: string;
                errors?: Record<string, string[]>;
              };
            };
          };
          const validationErrors = axiosErr?.response?.data?.errors;
          const firstValidationErr = validationErrors ? Object.values(validationErrors).flat()[0] : undefined;
          const apiMessage = firstValidationErr || axiosErr?.response?.data?.message || "Gagal membuat tagihan.";

          showErrorAlert("Gagal Membuat Tagihan", apiMessage);
          showErrorToast(apiMessage);
        },
      }
    );
  };

  if (!canCreate) {
    return (
      <NotAuthorized description="Anda tidak memiliki izin untuk membuat tagihan baru." />
    );
  }

  return (
    <div className="mx-auto flex max-w-full flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/administrasi/invoices"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Buat Tagihan Baru
          </h1>
          <p className="text-[13px] text-slate-400">
            Terbitkan tagihan baru secara manual untuk siswa bimbel
          </p>
        </div>
      </div>

      {/* Form Component */}
      <InvoiceForm
        onSubmit={handleSubmit}
        isPending={createMutation.isPending}
        isEditMode={false}
        backUrl="/administrasi/invoices"
      />
    </div>
  );
}
