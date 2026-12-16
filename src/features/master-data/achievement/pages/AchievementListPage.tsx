import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAchievements, useDeleteAchievement } from "../hooks/useAchievements";
import { AchievementTable } from "../components/table/AchievementTable";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Achievement } from "../types/achievement.type";
import {
  showConfirmation,
  showSuccessAlert,
  showErrorAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useDebounce } from "@/hooks/useDebounce";
import NotAuthorized from "@/features/NotAuthorized";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function AchievementListPage() {
  usePageTitle("Prestasi");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("achievements.list");

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: apiResponse, isLoading } = useAchievements({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const deleteMutation = useDeleteAchievement();

  const achievementsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/achievements/create");
  };

  const handleOpenEdit = (achievement: Achievement) => {
    navigate(`/master-data/achievements/update/${achievement.id}`);
  };

  const handleOpenDelete = async (achievement: Achievement) => {
    const result = await showConfirmation(
      "Hapus Prestasi",
      `Apakah Anda yakin ingin menghapus prestasi "${achievement.title}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(achievement.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Prestasi "${achievement.title}" berhasil dihapus.`);
          showSuccessToast("Prestasi berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus prestasi.");
          showErrorToast(apiMessage || "Gagal menghapus prestasi");
        },
      });
    }
  };

  if (!canList) {
    return <NotAuthorized />;
  }

  return (
    <div className="space-y-6">
      {isLoading ? (
        <TableSkeleton />
      ) : (
        <AchievementTable
          data={achievementsData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onCreate={handleOpenCreate}
          pageIndex={pageIndex}
          onPageChange={setPageIndex}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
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
