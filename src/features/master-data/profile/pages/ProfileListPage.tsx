import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useProfiles, useDeleteProfile } from "../hooks/useProfiles";
import { ProfileTable } from "../components/table/ProfileTable";
import { ImportProfileModal } from "../components/modal/ImportProfileModal";
import { downloadProfileTemplate } from "../services/profile.service";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Profile } from "../types/profile.types";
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

export default function ProfileListPage() {
  usePageTitle("Profil");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("profiles.list");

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

  // Modal State for Import & Template Download
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);

  const { data: apiResponse, isLoading } = useProfiles({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteProfile();

  const profilesData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate("/master-data/profiles/create");
  };

  const handleOpenImport = () => {
    setIsImportModalOpen(true);
  };

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloadingTemplate(true);
      await downloadProfileTemplate();
      showSuccessToast("Template Excel berhasil diunduh");
    } catch (err: unknown) {
      const apiMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      showErrorAlert("Gagal Mengunduh!", apiMessage || "Gagal mengunduh template Excel profil.");
      showErrorToast("Gagal mengunduh template");
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleOpenEdit = (profile: Profile) => {
    navigate(`/master-data/profiles/update/${profile.id}`);
  };

  const handleOpenDelete = async (profile: Profile) => {
    const result = await showConfirmation(
      "Hapus Profile",
      `Apakah Anda yakin ingin menghapus profile "${profile.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(profile.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Profile "${profile.name}" berhasil dihapus.`);
          showSuccessToast("Profile berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus profile.");
          showErrorToast(apiMessage || "Gagal menghapus profile");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar profile." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Profil Pengguna"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}
      {/* Table Skeleton or ProfileTable Component */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <ProfileTable
          data={profilesData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onCreate={handleOpenCreate}
          onImport={handleOpenImport}
          onDownloadTemplate={handleDownloadTemplate}
          isDownloadingTemplate={isDownloadingTemplate}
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

      {/* Modal Import Profile Excel */}
      <ImportProfileModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}

