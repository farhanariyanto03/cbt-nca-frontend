import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useUsers, useDeleteUser } from "../hooks/useUsers";
import { UserTable } from "../components/table/UserTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { User } from "../types/user.types";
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

export default function UserListPage() {
  usePageTitle("Manajemen Pengguna");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("users.list");

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: apiResponse, isLoading } = useUsers({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const deleteMutation = useDeleteUser();

  const usersData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/users/create");
  };

  const handleOpenEdit = (user: User) => {
    navigate(`/master-data/users/update/${user.id}`);
  };

  const handleOpenDelete = async (user: User) => {
    const result = await showConfirmation(
      "Hapus User",
      `Apakah Anda yakin ingin menghapus user "${user.email}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(user.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `User "${user.email}" berhasil dihapus.`);
          showSuccessToast("User berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus user.");
          showErrorToast(apiMessage || "Gagal menghapus user");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar user." />;
  }

  return (
    <div className="space-y-6">
      {/* Table Skeleton or UserTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <UserTable
          data={usersData}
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
