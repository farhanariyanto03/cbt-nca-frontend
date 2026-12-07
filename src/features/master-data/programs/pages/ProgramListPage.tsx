import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { usePrograms, useDeleteProgram } from "../hooks/usePrograms";
import { ProgramTable } from "../components/table/ProgramTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Program } from "../types/program.type";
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

export default function ProgramListPage() {
  usePageTitle("Program Pembelajaran");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("programs.list");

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

  const { data: apiResponse, isLoading } = usePrograms({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteProgram();

  const programsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/program/create");
  };

  const handleOpenEdit = (program: Program) => {
    navigate(`/master-data/program/update/${program.id}`);
  };

  const handleOpenDelete = async (program: Program) => {
    const result = await showConfirmation(
      "Hapus Program",
      `Apakah Anda yakin ingin menghapus program "${program.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(program.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Program "${program.name}" berhasil dihapus.`);
          showSuccessToast("Program berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus program.");
          showErrorToast(apiMessage || "Gagal menghapus program");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar program." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Program Pembelajaran"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}
      {/* Table Skeleton or ProgramTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <ProgramTable
          data={programsData}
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
