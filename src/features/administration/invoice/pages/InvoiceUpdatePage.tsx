import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Receipt } from "lucide-react";
import { useInvoiceById, useUpdateInvoice } from "../hooks/useInvoices";
import { InvoiceForm } from "../components/form/InvoiceForm";
import type { InvoiceFormValues } from "../schemas/invoice.schema";
import { FormSkeleton } from "@/components/ui/form-skeleton";
import {
  showConfirmation,
  showErrorAlert,
} from "@/components/ui/sweet-alert";
import { showSuccessToast, showErrorToast } from "@/components/ui/toast";
import { useHasPermission } from "@/hooks/useHasPermission";
import NotAuthorized from "@/features/NotAuthorized";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function InvoiceUpdatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canUpdate = hasPermission("invoices.update");

  const { data: response, isLoading } = useInvoiceById(id);
  const invoiceData = response?.data;

  usePageTitle(
    invoiceData
      ? `Ubah Tagihan - ${invoiceData.invoice_number}`
      : "Ubah Tagihan"
  );

  const updateMutation = useUpdateInvoice();

  const handleSubmit = async (formData: InvoiceFormValues) => {
    if (!id) return;

    const confirm = await showConfirmation(
      "Konfirmasi Simpan Perubahan",
      `Apakah Anda yakin ingin memperbarui tagihan ${invoiceData?.invoice_number ? `"${invoiceData.invoice_number}"` : ""}?`,
      "Ya, Simpan",
      "Batal"
    );
    if (!confirm.isConfirmed) return;

    updateMutation.mutate(
      {
        id,
        payload: {
          profile_id: formData.profile_id,
          program_id: formData.program_id || null,
          title: formData.title,
          billing_period: formData.billing_period || null,
          period_months: formData.period_months || 1,
          installment_count: formData.installment_count || null,
          amount: formData.amount,
          discount: formData.discount || 0,
          due_date: formData.due_date,
          status: formData.status,
          notes: formData.notes || null,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast("Tagihan berhasil diperbarui");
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
          const apiMessage = firstValidationErr || axiosErr?.response?.data?.message || "Gagal memperbarui tagihan.";

          showErrorAlert("Gagal Memperbarui Tagihan", apiMessage);
          showErrorToast(apiMessage);
        },
      }
    );
  };

  if (!canUpdate) {
    return (
      <NotAuthorized description="Anda tidak memiliki izin untuk mengubah data tagihan." />
    );
  }

  if (isLoading) {
    return <FormSkeleton />;
  }

  if (!id || !invoiceData) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Receipt className="h-12 w-12 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Data Tagihan tidak ditemukan.
        </p>
        <Link
          to="/administrasi/invoices"
          className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← Kembali ke daftar tagihan
        </Link>
      </div>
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
            Ubah Tagihan
          </h1>
          <p className="text-[13px] text-slate-400">
            Perbarui data tagihan nomor {invoiceData.invoice_number} ({invoiceData.title})
          </p>
        </div>
      </div>

      {/* Form Component */}
      <InvoiceForm
        initialData={invoiceData}
        onSubmit={handleSubmit}
        isPending={updateMutation.isPending}
        isEditMode={true}
        backUrl="/administrasi/invoices"
      />
    </div>
  );
}
