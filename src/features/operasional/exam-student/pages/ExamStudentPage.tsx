import { useState, useMemo } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Users } from "lucide-react";
import {
  useAvailableStudents,
  useSyncExamStudents,
} from "../hooks/useExamStudents";
import type { ExamAvailableStudent } from "../types/exam-student.types";
import { useExam } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { ExamDetailBanner } from "@/features/operasional/exam-question/components/ExamDetailBanner";
import { ExamStudentStats } from "../components/ExamStudentStats";
import { ExamStudentToolbar } from "../components/ExamStudentToolbar";
import { ExamStudentTable } from "../components/ExamStudentTable";
import { ExamStudentBottomBar } from "../components/ExamStudentBottomBar";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import {
  showErrorAlert,
  showConfirmation,
  showSuccessAlert,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";

export default function ExamStudentPage() {
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canManageStudents = hasPermission("exam-students.create");

  const params = useParams<{
    programId?: string;
    modulId?: string;
    examId?: string;
  }>();
  const [searchParams] = useSearchParams();

  const programId = params.programId || searchParams.get("program_id") || "";
  const modulId = params.modulId || searchParams.get("modul_id") || "";
  const examId = params.examId || searchParams.get("exam_id") || "";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedFilter, setSelectedFilter] = useState<"all" | "assigned" | "unassigned">("all");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Live Selection State
  const [customSelectedIds, setCustomSelectedIds] = useState<Set<string> | null>(null);

  // Queries
  const { data: examResponse } = useExam(examId || undefined);
  const exam = examResponse?.data;
  usePageTitle(exam ? `Akses Siswa - ${exam.title}` : "Ketersediaan & Akses Siswa");

  const actualModulId = modulId || exam?.modul_id || "";
  const { data: modulResponse } = useModul(actualModulId || undefined);
  const modul = modulResponse?.data || exam?.modul;

  const actualProgramId = programId || exam?.program_id || modul?.program_id || "";
  const { data: programResponse } = useProgram(actualProgramId || undefined);
  const program = programResponse?.data || exam?.program;

  // Fetch all available students for the exam
  const {
    data: studentsResponse,
    isLoading: isStudentsLoading,
    isError,
    refetch,
  } = useAvailableStudents(examId || undefined, { all: true, status: "active" });

  const syncMutation = useSyncExamStudents();

  const allStudents = useMemo<ExamAvailableStudent[]>(() => {
    return (studentsResponse?.data || []).filter((student: ExamAvailableStudent) => {
      const profileStatus = student.profile?.status ?? student.program_student_status;
      return profileStatus?.toLowerCase() === "active";
    });
  }, [studentsResponse]);

  // Derived initial selection from server response
  const initialSelectedIds = useMemo(() => {
    const set = new Set<string>();
    allStudents.forEach((student: ExamAvailableStudent) => {
      if (student.is_assigned || student.is_selected) {
        set.add(student.profile_id);
      }
    });
    return set;
  }, [allStudents]);

  // Active selection state: custom user edits or fallback to server state
  const selectedProfileIds = customSelectedIds ?? initialSelectedIds;

  // Client-side filtering and search
  const filteredStudents = useMemo<ExamAvailableStudent[]>(() => {
    return allStudents.filter((student: ExamAvailableStudent) => {
      // Keyword search
      if (debouncedSearch) {
        const query = debouncedSearch.toLowerCase();
        const matchesName = student.name?.toLowerCase().includes(query);
        const matchesEmail = student.email?.toLowerCase().includes(query);
        const matchesPhone = student.phone?.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesPhone) return false;
      }

      // Status filter
      const isSelected = selectedProfileIds.has(student.profile_id);
      if (selectedFilter === "assigned" && !isSelected) return false;
      if (selectedFilter === "unassigned" && isSelected) return false;

      return true;
    });
  }, [allStudents, debouncedSearch, selectedFilter, selectedProfileIds]);

  // Paginated slice for the table view
  const paginatedData = useMemo<ExamAvailableStudent[]>(() => {
    const start = pageIndex * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, pageIndex, pageSize]);

  // Handlers for student selection
  const handleToggleStudent = (profileId: string, isChecked: boolean) => {
    const next = new Set(selectedProfileIds);
    if (isChecked) {
      next.add(profileId);
    } else {
      next.delete(profileId);
    }
    setCustomSelectedIds(next);
  };

  const handleSelectAllFiltered = () => {
    const next = new Set(selectedProfileIds);
    filteredStudents.forEach((student: ExamAvailableStudent) => next.add(student.profile_id));
    setCustomSelectedIds(next);
  };

  const handleDeselectAll = () => {
    setCustomSelectedIds(new Set());
  };

  const handleToggleCurrentPage = () => {
    const isAllCurrentSelected =
      paginatedData.length > 0 &&
      paginatedData.every((s: ExamAvailableStudent) => selectedProfileIds.has(s.profile_id));

    const next = new Set(selectedProfileIds);
    if (isAllCurrentSelected) {
      paginatedData.forEach((s: ExamAvailableStudent) => next.delete(s.profile_id));
    } else {
      paginatedData.forEach((s: ExamAvailableStudent) => next.add(s.profile_id));
    }
    setCustomSelectedIds(next);
  };

  const handleReset = () => {
    setCustomSelectedIds(null);
  };

  const backUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}`;

  // Submit Handler
  const handleSave = async () => {
    if (!examId) return;

    const count = selectedProfileIds.size;
    const confirmMessage =
      count > 0
        ? `Apakah Anda yakin ingin memberikan akses ujian "${exam?.title ?? ""}" kepada ${count} siswa terpilih?`
        : `Apakah Anda yakin ingin menghapus semua akses siswa untuk ujian "${exam?.title ?? ""}"?`;

    const result = await showConfirmation(
      "Simpan Akses Siswa",
      confirmMessage,
      "Ya, Simpan",
      "Batal",
      "question"
    );

    if (result.isConfirmed) {
      syncMutation.mutate(
        {
          examId,
          payload: {
            profile_ids: Array.from(selectedProfileIds),
          },
        },
        {
          onSuccess: (res) => {
            showSuccessAlert(
              "Berhasil!",
              res.message || "Akses siswa untuk ujian berhasil disimpan."
            );
            showSuccessToast("Akses siswa berhasil disimpan");
            navigate(backUrl);
          },
          onError: (err: any) => {
            const message =
              err?.response?.data?.message ||
              err?.message ||
              "Gagal menyimpan akses siswa untuk ujian.";
            showErrorAlert("Gagal Menyimpan", message);
            showErrorToast(message);
          },
        }
      );
    }
  };

  if (!canManageStudents) {
    return (
      <NoPermission description="Anda tidak memiliki izin untuk mengelola akses siswa pada ujian." />
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-28">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Ketersediaan & Akses Siswa
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tentukan siswa yang memiliki hak akses untuk mengerjakan ujian ini
          </p>
        </div>
      </div>

      {/* Exam Details Context Banner */}
      <ExamDetailBanner exam={exam} modul={modul} program={program} />

      {/* Real-time Stats Summary */}
      {!isStudentsLoading && (
        <ExamStudentStats
          totalStudents={allStudents.length}
          selectedCount={selectedProfileIds.size}
        />
      )}

      {/* Toolbar & Filter */}
      <ExamStudentToolbar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPageIndex(0);
        }}
        selectedFilter={selectedFilter}
        onFilterChange={(filter) => {
          setSelectedFilter(filter);
          setPageIndex(0);
        }}
        onSelectAll={handleSelectAllFiltered}
        onDeselectAll={handleDeselectAll}
        totalFilteredCount={filteredStudents.length}
        totalSelectedCount={selectedProfileIds.size}
      />

      {/* Main Content: Table or Empty/Error States */}
      {isStudentsLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-3">
            Gagal memuat daftar ketersediaan siswa untuk ujian ini.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 text-white hover:bg-red-500 transition cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1">
            Tidak ada data siswa
          </h3>
          <p className="text-xs text-slate-400 max-w-sm">
            {search || selectedFilter !== "all"
              ? "Tidak ada siswa yang sesuai dengan filter pencarian Anda."
              : "Belum ada siswa yang terdaftar di program ujian ini."}
          </p>
        </div>
      ) : (
        <ExamStudentTable
          data={paginatedData}
          selectedProfileIds={selectedProfileIds}
          onToggleStudent={handleToggleStudent}
          onToggleAllCurrentPage={handleToggleCurrentPage}
          pageIndex={pageIndex}
          onPageChange={setPageIndex}
          pageSize={pageSize}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPageIndex(0);
          }}
          meta={{
            current_page: pageIndex + 1,
            last_page: Math.ceil(filteredStudents.length / pageSize) || 1,
            per_page: pageSize,
            total: filteredStudents.length,
          }}
          totalSelectedCount={selectedProfileIds.size}
        />
      )}

      {/* Floating Sticky Save Bar */}
      <ExamStudentBottomBar
        selectedCount={selectedProfileIds.size}
        totalStudents={allStudents.length}
        isSaving={syncMutation.isPending}
        onReset={handleReset}
        onSave={handleSave}
      />
    </div>
  );
}
