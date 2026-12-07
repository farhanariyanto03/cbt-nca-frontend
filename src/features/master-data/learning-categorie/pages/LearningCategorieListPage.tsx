import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useLearningCategories, useDeleteLearningCategorie } from "../hooks/useLearningCategories";
import { LearningCategorieTable } from "../components/table/LearningCategorieTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { LearningCategorie } from "../types/learning-categorie.type";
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

export default function LearningCategorieListPage() {
  usePageTitle("Kategori Pembelajaran");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("learning-categories.list");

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

  const { data: apiResponse, isLoading } = useLearningCategories({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteLearningCategorie();

  const categoriesData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/learning-categories/create");
  };

  const handleOpenEdit = (category: LearningCategorie) => {
    navigate(`/master-data/learning-categories/update/${category.id}`);
  };

  const handleOpenDelete = async (category: LearningCategorie) => {
    const result = await showConfirmation(
      "Hapus Jenis Program",
      `Apakah Anda yakin ingin menghapus jenis program "${category.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(category.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Jenis program "${category.name}" berhasil dihapus.`);
          showSuccessToast("Jenis program berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus jenis program.");
          showErrorToast(apiMessage || "Gagal menghapus jenis program");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar jenis program." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Jenis Program"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}
      {/* Table Skeleton or LearningCategorieTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <LearningCategorieTable
          data={categoriesData}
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
