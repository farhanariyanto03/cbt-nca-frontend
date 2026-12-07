import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useBimbels, useDeleteBimbel } from "../hooks/useBimbels";
import { BimbelTable } from "../components/table/BimbelTable";
import { BimbelDetailModal } from "../components/detail/BimbelDetailModal";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Bimbel } from "../types/bimbel.types";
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

export default function BimbelListPage() {
  usePageTitle("Data Bimbel");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("bimbels.list");

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [detailBimbel, setDetailBimbel] = useState<Bimbel | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { data: apiResponse, isLoading } = useBimbels({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const deleteMutation = useDeleteBimbel();

  const bimbelsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/bimbel/create");
  };

  const handleOpenEdit = (bimbel: Bimbel) => {
    navigate(`/master-data/bimbel/update/${bimbel.id}`);
  };

  const handleOpenView = (bimbel: Bimbel) => {
    setDetailBimbel(bimbel);
    setIsDetailOpen(true);
  };

  const handleOpenDelete = async (bimbel: Bimbel) => {
    const result = await showConfirmation(
      "Hapus Bimbel",
      `Apakah Anda yakin ingin menghapus bimbel "${bimbel.name}"? Semua data siswa, tentor, program, dan ujian yang terkait akan terhapus atau terpengaruh.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(bimbel.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Bimbel "${bimbel.name}" berhasil dihapus.`);
          showSuccessToast("Bimbel berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus bimbel.");
          showErrorToast(apiMessage || "Gagal menghapus bimbel");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar bimbel." />;
  }

  return (
    <div className="space-y-6">
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <BimbelTable
          data={bimbelsData}
          onView={handleOpenView}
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

      <BimbelDetailModal
        bimbel={detailBimbel}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setDetailBimbel(null);
        }}
      />
    </div>
  );
}
