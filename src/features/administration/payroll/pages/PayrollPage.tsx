import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import NotAuthorized from "@/features/NotAuthorized";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { showDeleteConfirmation, showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { usePayrolls, useDeletePayroll } from "../hooks/usePayrolls";
import { PayrollTable } from "../components/table/PayrollTable";
import { PayPayrollModal } from "../components/modal/PayPayrollModal";
import { EditPayrollAdjustmentModal } from "../components/modal/EditPayrollAdjustmentModal";
import type { Payroll, PayrollStatus } from "../types/payroll.types";

export default function PayrollPage() {
  usePageTitle("Honor & Slip Gaji Tentor");
  const navigate = useNavigate();

  const { hasPermission } = useHasPermission();
  const canList = hasPermission("payrolls.list");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PayrollStatus | "all">("all");

  const [payModalItem, setPayModalItem] = useState<Payroll | null>(null);
  const [isPayOpen, setIsPayOpen] = useState(false);

  const [editModalItem, setEditModalItem] = useState<Payroll | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const deleteMutation = useDeletePayroll();

  const { data: payrollsResponse, isLoading, refetch } = usePayrolls({
    page,
    per_page: pageSize,
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  const payrolls = Array.isArray(payrollsResponse?.data) ? payrollsResponse.data : [];
  const meta = payrollsResponse?.meta;

  const handleOpenPay = (payroll: Payroll) => {
    setPayModalItem(payroll);
    setIsPayOpen(true);
  };

  const handleOpenEdit = (payroll: Payroll) => {
    setEditModalItem(payroll);
    setIsEditOpen(true);
  };

  const handleDelete = (payroll: Payroll) => {
    showDeleteConfirmation(
      "Hapus Slip Gaji?",
      `Apakah Anda yakin ingin menghapus slip gaji ${payroll.payroll_number}? Sesi mengajar yang terkait akan dikembalikan sehingga dapat digaji di payroll berikutnya.`,
      "Ya, Hapus!",
      "Batal"
    ).then((res) => {
      if (res.isConfirmed) {
        deleteMutation.mutate(payroll.id, {
          onSuccess: () => {
            showSuccessToast("Slip gaji berhasil dihapus.");
            refetch();
          },
          onError: (err: unknown) => {
            const apiMessage =
              err && typeof err === "object" && "response" in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data
                    ?.message
                : "Gagal menghapus slip gaji.";
            showErrorAlert("Gagal", apiMessage || "Gagal menghapus slip gaji.");
          },
        });
      }
    });
  };

  if (!canList) {
    return <NotAuthorized description="Anda tidak memiliki izin untuk melihat daftar gaji tentor." />;
  }

  return (
    <div className="space-y-6">
      {/* Payroll Table */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <PayrollTable
          data={payrolls}
          meta={meta}
          pageIndex={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onPay={handleOpenPay}
          onEditAdjustment={handleOpenEdit}
          onDelete={handleDelete}
          onRowClick={(payroll) => navigate(`/administrasi/payrolls/${payroll.id}`)}
        />
      )}

      {/* Modals */}
      <PayPayrollModal
        open={isPayOpen}
        onOpenChange={setIsPayOpen}
        payroll={payModalItem}
        onSuccess={() => refetch()}
      />

      <EditPayrollAdjustmentModal
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        payroll={editModalItem}
        onSuccess={() => refetch()}
      />
    </div>
  );
}

