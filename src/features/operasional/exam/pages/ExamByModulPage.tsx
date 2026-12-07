import { useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { useExams, useDeleteExam } from "../hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { ExamTable } from "../components/table/ExamTable";
import { ExamTokenModal } from "../components/modal/ExamTokenModal";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Exam } from "../types/exam.type";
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

export default function ExamByModulPage() {
  const { programId, modulId } = useParams<{ programId: string; modulId: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("exams.list");
  const canCreate = hasPermission("exams.create");

  const [selectedExamForToken, setSelectedExamForToken] = useState<Exam | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: modulResponse, isLoading: isModulLoading } = useModul(modulId);
  const modul = modulResponse?.data;
  usePageTitle(modul ? `Daftar Ujian - ${modul.name}` : "Daftar Ujian");

  const { data: programResponse, isLoading: isProgramLoading } = useProgram(programId);
  const program = programResponse?.data;

  const { data: apiResponse, isLoading: isExamsLoading } = useExams({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    modul_id: modulId,
  });

  const deleteMutation = useDeleteExam();

  const examsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data;
    }
    return [];
  }, [apiResponse]);

  const handleOpenCreate = () => {
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/create`);
  };

  const handleOpenEdit = (exam: Exam) => {
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/update/${exam.id}`);
  };

  const handleOpenDetail = (exam: Exam) => {
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/detail/${exam.id}`);
  };

  const handleOpenPickQuestionBank = (exam: Exam) => {
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/question/${exam.id}`);
  };

  const handleOpenManageStudents = (exam: Exam) => {
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/student/${exam.id}`);
  };

  const handleOpenDelete = async (exam: Exam) => {
    const result = await showConfirmation(
      "Hapus Ujian",
      `Apakah Anda yakin ingin menghapus ujian "${exam.title}"? Tindakan ini tidak dapat dibatalkan.`,
      "Ya, Hapus",
      "Batal",
      "warning"
    );

    if (result.isConfirmed) {
      deleteMutation.mutate(exam.id, {
        onSuccess: () => {
          showSuccessAlert("Berhasil!", `Ujian "${exam.title}" berhasil dihapus.`);
          showSuccessToast("Ujian berhasil dihapus");
        },
        onError: (error: unknown) => {
          const apiMessage =
            error && typeof error === "object" && "response" in error
              ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal!", apiMessage || "Gagal menghapus ujian.");
          showErrorToast(apiMessage || "Gagal menghapus ujian");
        },
      });
    }
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar ujian." />;
  }

  const isHeaderLoading = isModulLoading || isProgramLoading;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/operasional/exam/program/${programId}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Daftar Ujian
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelola jadwal dan pengaturan ujian pada modul ini
          </p>
        </div>
      </div>

      {/* Context Banner */}
      {!isHeaderLoading && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Modul Icon */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-tight">
                {modul?.name ?? "Modul"}
              </h2>
              {program && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <GraduationCap className="h-3 w-3 text-slate-400" />
                  <span className="text-[11px] text-slate-400">{program.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Exam Table */}
      {isExamsLoading && !apiResponse ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <ExamTable
          data={examsData}
          onEdit={handleOpenEdit}
          onDelete={handleOpenDelete}
          onViewDetail={handleOpenDetail}
          onSelectQuestionBank={handleOpenPickQuestionBank}
          onManageStudents={handleOpenManageStudents}
          onViewToken={(exam) => setSelectedExamForToken(exam)}
          onCreate={canCreate ? handleOpenCreate : undefined}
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

      {/* Exam Token Modal */}
      <ExamTokenModal
        isOpen={Boolean(selectedExamForToken)}
        onClose={() => setSelectedExamForToken(null)}
        exam={selectedExamForToken}
      />
    </div>
  );
}
