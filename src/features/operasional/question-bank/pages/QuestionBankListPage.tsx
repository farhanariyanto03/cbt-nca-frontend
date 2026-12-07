import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  useQuestionBanks,
  useDeleteQuestionBank,
  useUpdateQuestionBankStatus,
  useUpdateQuestionBankPractice,
} from "../hooks/useQuestionBanks";
import { QuestionBankTable } from "../components/table/QuestionBankTable";
import { QuestionBankModal } from "../components/modal/QuestionBankModal";
import { ImportQuestionModal } from "../components/modal/ImportQuestionModal";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { QuestionBank } from "../types/question-bank.types";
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

export default function QuestionBankListPage() {
  usePageTitle("Bank Soal");
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("question-banks.list");
  const navigate = useNavigate();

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

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuestionBank, setSelectedQuestionBank] = useState<QuestionBank | null>(null);

  // Import Modal State
  const [importTargetBank, setImportTargetBank] = useState<QuestionBank | null>(null);

  const { data: apiResponse, isLoading } = useQuestionBanks({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const deleteMutation = useDeleteQuestionBank();
  const updateStatusMutation = useUpdateQuestionBankStatus();
  const updatePracticeMutation = useUpdateQuestionBankPractice();

  const questionBanksData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    setSelectedQuestionBank(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (qb: QuestionBank) => {
    setSelectedQuestionBank(qb);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedQuestionBank(null);
  };

  const handleOpenImport = (qb: QuestionBank) => {
    setImportTargetBank(qb);
  };

  const handleCloseImport = () => {
    setImportTargetBank(null);
  };

  const handlePreview = useCallback(
    (qb: QuestionBank) => {
      navigate(`/operasional/question-bank/${qb.id}`);
    },
    [navigate]
  );

  const handleOpenDelete = async (qb: QuestionBank) => {
    const result = await showConfirmation(
      "Hapus Bank Soal",
      `Apakah Anda yakin ingin menghapus bank soal "${qb.name}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(qb.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Bank Soal "${qb.name}" berhasil dihapus.`);
          showSuccessToast("Bank Soal berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus Bank Soal.");
          showErrorToast(apiMessage || "Gagal menghapus Bank Soal");
        },
      });
    }
  };

  const handleToggleStatus = async (qb: QuestionBank) => {
    const currentStatus = (qb.status || "draft").toLowerCase();
    const nextStatus = currentStatus === "public" ? "draft" : "public";
    const nextStatusLabel = nextStatus === "public" ? "Publikasikan" : "Jadikan Draft";
    const message =
      nextStatus === "public"
        ? `Apakah Anda yakin ingin mempublikasikan bank soal "${qb.name}"? Bank soal yang berstatus public dapat digunakan untuk modul ujian.`
        : `Apakah Anda yakin ingin mengubah status bank soal "${qb.name}" menjadi draft?`;

    const result = await showConfirmation(
      `${nextStatusLabel} Bank Soal`,
      message,
      `Ya, ${nextStatusLabel}`,
      "Batal",
      "question"
    );

    if (result.isConfirmed) {
      updateStatusMutation.mutate(
        { id: qb.id, status: nextStatus },
        {
          onSuccess: () => {
            showSuccessAlert(
              "Berhasil!",
              `Status bank soal "${qb.name}" berhasil diubah menjadi ${nextStatus}.`
            );
            showSuccessToast(`Status berhasil diubah menjadi ${nextStatus}`);
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal mengubah status bank soal.");
            showErrorToast(apiMessage || "Gagal mengubah status bank soal");
          },
        }
      );
    }
  };

  const handleTogglePractice = async (qb: QuestionBank) => {
    const isPractice = Boolean(qb.practice === true || qb.practice === 1);
    const nextPractice = !isPractice;
    const actionLabel = nextPractice ? "Aktifkan" : "Nonaktifkan";
    const message = nextPractice
      ? `Apakah Anda yakin ingin mengaktifkan bank soal "${qb.name}" untuk latihan soal siswa?`
      : `Apakah Anda yakin ingin menonaktifkan bank soal "${qb.name}" dari latihan soal siswa?`;

    const result = await showConfirmation(
      `${actionLabel} Latihan Soal`,
      message,
      `Ya, ${actionLabel}`,
      "Batal",
      "question"
    );

    if (result.isConfirmed) {
      updatePracticeMutation.mutate(
        { id: qb.id, practice: nextPractice ? 1 : 0 },
        {
          onSuccess: () => {
            showSuccessAlert(
              "Berhasil!",
              `Bank soal "${qb.name}" berhasil ${nextPractice ? "diaktifkan" : "dinonaktifkan"} untuk latihan soal.`
            );
            showSuccessToast(`Latihan soal berhasil ${nextPractice ? "diaktifkan" : "dinonaktifkan"}`);
          },
          onError: (error: unknown) => {
            const apiMessage =
              error && typeof error === "object" && "response" in error
                ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal!", apiMessage || "Gagal memperbarui status latihan soal.");
            showErrorToast(apiMessage || "Gagal memperbarui status latihan soal");
          },
        }
      );
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar Bank Soal." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Bank Soal"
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
        <QuestionBankTable
          data={questionBanksData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onPreview={handlePreview}
          onImport={handleOpenImport}
          onToggleStatus={handleToggleStatus}
          onTogglePractice={handleTogglePractice}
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

      {/* Modal Tambah / Ubah Bank Soal */}
      <QuestionBankModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        questionBankToEdit={selectedQuestionBank}
        bimbelId={bimbelId}
      />

      {/* Modal Import Soal Excel */}
      <ImportQuestionModal
        isOpen={!!importTargetBank}
        onClose={handleCloseImport}
        questionBankId={importTargetBank?.id ?? ""}
        questionBankName={importTargetBank?.name}
      />
    </div>
  );
}

