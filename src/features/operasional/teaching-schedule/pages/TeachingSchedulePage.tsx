import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { startOfMonth, endOfMonth, format } from "date-fns";
import type { DateRange } from "react-day-picker";
import {
  useTeachingSchedules,
  useGroupedTeachingSchedules,
  useTeachingScheduleStats,
  useDeleteTeachingSchedule,
} from "../hooks/useTeachingSchedules";
import { TeachingScheduleTable } from "../components/table/TeachingScheduleTable";
import { TeachingScheduleHeader } from "../components/header/TeachingScheduleHeader";
import { TeachingScheduleStatsCards } from "../components/stats/TeachingScheduleStatsCards";
import { TeachingScheduleGroupedAccordion } from "../components/grouped/TeachingScheduleGroupedAccordion";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import type {
  TeachingSchedule,
  TeachingScheduleStatus,
} from "../types/teaching-schedule.types";
import {
  showConfirmation,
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
import { SubmitJournalModal } from "@/features/operasional/teaching-journal/components/modal/SubmitJournalModal";
import { JournalDetailModal } from "@/features/operasional/teaching-journal/components/modal/JournalDetailModal";

export default function TeachingSchedulePage() {
  usePageTitle("Jadwal Mengajar");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList =
    hasPermission("teaching-schedules.list") ||
    hasPermission("teaching-schedules.menu");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  // View mode: 'table' (flat sessions) or 'grouped' (accordion master-detail)
  const [viewMode, setViewMode] = useState<"table" | "grouped">("table");

  // Journal modal states
  const [selectedJournalSchedule, setSelectedJournalSchedule] = useState<TeachingSchedule | null>(null);
  const [isSubmitJournalOpen, setIsSubmitJournalOpen] = useState(false);
  const [isDetailJournalOpen, setIsDetailJournalOpen] = useState(false);

  // Query & Pagination states
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [statusFilter, setStatusFilter] = useState<TeachingScheduleStatus | "all">("all");

  // Date Range Filter (Default: Bulan Sekarang / Current Month)
  const defaultDateRange = useMemo<DateRange>(() => {
    const now = new Date();
    return {
      from: startOfMonth(now),
      to: endOfMonth(now),
    };
  }, []);

  const [dateRange, setDateRange] = useState<DateRange | undefined>(defaultDateRange);

  const dateFrom = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : undefined;
  const dateTo = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined;

  const filterParams = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      bimbel_id: bimbelId,
      status: statusFilter !== "all" ? statusFilter : undefined,
      date_from: dateFrom,
      date_to: dateTo,
    }),
    [debouncedSearch, bimbelId, statusFilter, dateFrom, dateTo]
  );

  // Queries
  const { data: statsResponse, isLoading: isStatsLoading } = useTeachingScheduleStats({
    bimbel_id: bimbelId,
  });

  const {
    data: tableResponse,
    isLoading: isTableLoading,
    refetch: refetchTable,
  } = useTeachingSchedules({
    ...filterParams,
    page: pageIndex + 1,
    per_page: pageSize,
  });

  const {
    data: groupedResponse,
    isLoading: isGroupedLoading,
    refetch: refetchGrouped,
  } = useGroupedTeachingSchedules(filterParams);

  const deleteMutation = useDeleteTeachingSchedule();

  const schedulesData = useMemo(() => {
    if (tableResponse?.data && Array.isArray(tableResponse.data)) {
      return tableResponse.data;
    }
    return [];
  }, [tableResponse]);

  const groupedData = useMemo(() => {
    if (groupedResponse?.data && Array.isArray(groupedResponse.data)) {
      return groupedResponse.data;
    }
    return [];
  }, [groupedResponse]);

  const hasActiveFilters = Boolean(
    search ||
      statusFilter !== "all" ||
      dateRange?.from?.getTime() !== defaultDateRange.from?.getTime() ||
      dateRange?.to?.getTime() !== defaultDateRange.to?.getTime()
  );

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setDateRange(defaultDateRange);
    setPageIndex(0);
  };

  const handleRefetch = () => {
    refetchTable();
    refetchGrouped();
  };

  // Handlers
  const handleOpenCreate = () => {
    navigate("/operasional/schedule/create");
  };

  const handleOpenEdit = (schedule: TeachingSchedule) => {
    if (schedule.status === "completed") {
      showErrorAlert("Perhatian", "Jadwal mengajar yang telah selesai (completed) tidak dapat diubah.");
      return;
    }
    navigate(`/operasional/schedule/update/${schedule.id}`);
  };

  const handleOpenDetail = (schedule: TeachingSchedule) => {
    navigate(`/operasional/schedule/detail/${schedule.id}`);
  };

  const handleOpenJournal = (schedule: TeachingSchedule) => {
    setSelectedJournalSchedule(schedule);
    if (schedule.journal) {
      setIsDetailJournalOpen(true);
    } else {
      setIsSubmitJournalOpen(true);
    }
  };

  const handleDelete = async (schedule: TeachingSchedule) => {
    if (schedule.status === "completed") {
      showErrorAlert("Perhatian", "Jadwal mengajar yang telah selesai (completed) tidak dapat dihapus.");
      return;
    }
    if (schedule.group_id) {
      const isDark = document.documentElement.classList.contains("dark");
      const result = await Swal.fire({
        icon: "warning",
        title: "Hapus Jadwal Mengajar",
        html: `
          <div class="text-left space-y-2 text-xs">
            <p>Jadwal <strong>"${schedule.title}"</strong> merupakan bagian dari kelompok jadwal berulang.</p>
            <p class="text-slate-400">Pilih opsi penghapusan yang diinginkan:</p>
          </div>
        `,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Hapus Seluruh Kelompok",
        denyButtonText: "Hapus Sesi Ini Saja",
        cancelButtonText: "Batal",
        confirmButtonColor: "#ef4444",
        denyButtonColor: "#f59e0b",
        cancelButtonColor: "#6b7280",
        background: isDark ? "#0f172a" : undefined,
        color: isDark ? "#f8fafc" : undefined,
      });

      if (result.isConfirmed) {
        deleteMutation.mutate(
          { id: schedule.id, deleteGroup: true },
          {
            onSuccess: () => {
              showSuccessToast("Seluruh rangkaian jadwal berhasil dihapus");
              handleRefetch();
            },
            onError: (error: unknown) => {
              const apiMessage =
                error && typeof error === "object" && "response" in error
                  ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                  : undefined;
              showErrorAlert("Gagal!", apiMessage || "Gagal menghapus rangkaian jadwal.");
            },
          }
        );
      } else if (result.isDenied) {
        deleteMutation.mutate(
          { id: schedule.id, deleteGroup: false },
          {
            onSuccess: () => {
              showSuccessToast(`Jadwal "${schedule.title}" berhasil dihapus`);
              handleRefetch();
            },
            onError: (error: unknown) => {
              const apiMessage =
                error && typeof error === "object" && "response" in error
                  ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
                  : undefined;
              showErrorAlert("Gagal!", apiMessage || "Gagal menghapus jadwal.");
            },
          }
        );
      }
      return;
    }

    const result = await showConfirmation(
      "Hapus Jadwal Mengajar",
      `Apakah Anda yakin ingin menghapus jadwal "${schedule.title}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(schedule.id, {
        onSuccess: () => {
          showSuccessToast(`Jadwal "${schedule.title}" berhasil dihapus`);
          handleRefetch();
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus jadwal mengajar.");
          showErrorToast(apiMessage || "Gagal menghapus jadwal");
        },
      });
    }
  };

  if (!canList) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk melihat daftar jadwal mengajar." />
    );
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Jadwal Mengajar Bimbel"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}

      {/* Summary KPI Stats */}
      <TeachingScheduleStatsCards
        stats={statsResponse?.data}
        isLoading={isStatsLoading}
      />

      {/* Main Container Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
        <TeachingScheduleHeader
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPageIndex(0);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPageIndex(0);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setDateRange(range);
            setPageIndex(0);
          }}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          onCreate={handleOpenCreate}
        />

        <CardContent className={viewMode === "table" ? "p-0" : "p-4 sm:p-6"}>
          {viewMode === "table" ? (
            isTableLoading ? (
              <TableSkeleton rowCount={pageSize} />
            ) : (
              <TeachingScheduleTable
                data={schedulesData}
                onView={handleOpenDetail}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
                onJournal={handleOpenJournal}
                pageIndex={pageIndex}
                onPageChange={setPageIndex}
                pageSize={pageSize}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setPageIndex(0);
                }}
                meta={tableResponse?.meta}
              />
            )
          ) : (
            <TeachingScheduleGroupedAccordion
              groups={groupedData}
              isLoading={isGroupedLoading}
              onView={handleOpenDetail}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onJournal={handleOpenJournal}
              onCreate={handleOpenCreate}
            />
          )}
        </CardContent>
      </Card>

      {/* Direct Journal Submission & View Modals */}
      <SubmitJournalModal
        open={isSubmitJournalOpen}
        onOpenChange={setIsSubmitJournalOpen}
        schedule={selectedJournalSchedule}
        journal={selectedJournalSchedule?.journal}
        onSuccess={handleRefetch}
      />

      <JournalDetailModal
        open={isDetailJournalOpen}
        onOpenChange={setIsDetailJournalOpen}
        journal={selectedJournalSchedule?.journal || null}
        onEdit={() => {
          setIsDetailJournalOpen(false);
          setIsSubmitJournalOpen(true);
        }}
      />
    </div>
  );
}