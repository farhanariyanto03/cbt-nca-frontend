import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useModuls, useDeleteModul } from "../hooks/useModuls";
import { ModulTable } from "../components/table/ModulTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Modul } from "../types/modul.type";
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

export default function ModulListPage() {
  usePageTitle("Modul Pembelajaran");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("moduls.list");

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

  const { data: apiResponse, isLoading } = useModuls({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteModul();

  const modulsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/modul/create");
  };

  const handleOpenEdit = (modul: Modul) => {
    navigate(`/master-data/modul/update/${modul.id}`);
  };

  const handleOpenDelete = async (modul: Modul) => {
    const result = await showConfirmation(
      "Hapus Modul",
      `Apakah Anda yakin ingin menghapus modul "${modul.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(modul.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Modul "${modul.name}" berhasil dihapus.`);
          showSuccessToast("Modul berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus modul.");
          showErrorToast(apiMessage || "Gagal menghapus modul");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar modul." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Modul Pembelajaran"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}
      {/* Table Skeleton or ModulTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <ModulTable
          data={modulsData}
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
