import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useBankAccounts, useDeleteBankAccount } from "../hooks/useBankAccount";
import { BankAccountTable } from "../components/table/BankAccountTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { BankAccount } from "../types/bank-account.types";
import {
  showConfirmation,
  showSuccessAlert,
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

export default function BankAccountPage() {
  usePageTitle("Akun Bank");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("bank-accounts.list");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: apiResponse, isLoading } = useBankAccounts({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteBankAccount();

  const bankAccountsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/administrasi/bank-account/create");
  };

  const handleOpenEdit = (account: BankAccount) => {
    navigate(`/administrasi/bank-account/update/${account.id}`);
  };

  const handleOpenDelete = async (account: BankAccount) => {
    const result = await showConfirmation(
      "Hapus Akun Bank",
      `Apakah Anda yakin ingin menghapus rekening bank "${account.bank_name} - ${account.account_number}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(account.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Akun Bank "${account.bank_name}" berhasil dihapus.`);
          showSuccessToast("Akun Bank berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus akun bank.");
          showErrorToast(apiMessage || "Gagal menghapus akun bank");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar akun bank." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Akun Bank Bimbel"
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
        <BankAccountTable
          data={bankAccountsData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onCreate={handleOpenCreate}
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
        />
      )}
    </div>
  );
}