import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useRoles, useDeleteRole } from "../hooks/useRoles";
import { RoleTable } from "../components/table/RoleTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Role } from "../types/role.types";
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

export default function RoleListPage() {
  usePageTitle("Manajemen Role");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("roles.list");

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: apiResponse, isLoading } = useRoles({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const deleteMutation = useDeleteRole();

  const rolesData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/roles/create");
  };

  const handleOpenEdit = (role: Role) => {
    navigate(`/master-data/roles/update/${role.id}`);
  };

  const handleOpenDelete = async (role: Role) => {
    const result = await showConfirmation(
      "Hapus Role",
      `Apakah Anda yakin ingin menghapus role "${role.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(role.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Role "${role.name}" berhasil dihapus.`);
          showSuccessToast("Role berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus role.");
          showErrorToast(apiMessage || "Gagal menghapus role");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar role." />;
  }

  return (
    <div className="space-y-6">
      {/* Table Skeleton or RoleTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <RoleTable
          data={rolesData}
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
