import { useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { useExams } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { RekapExamTable } from "../components/table/RekapExamTable";
import { ExamTokenModal } from "@/features/operasional/exam/components/modal/ExamTokenModal";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import type { Exam } from "@/features/operasional/exam/types/exam.type";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function RekapExamByModulPage() {
  const { programId, modulId } = useParams<{ programId: string; modulId: string }>();
  const navigate = useNavigate();

  const [selectedExamForToken, setSelectedExamForToken] = useState<Exam | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: modulResponse, isLoading: isModulLoading } = useModul(modulId);
  const modul = modulResponse?.data;
  usePageTitle(modul ? `Rekap Ujian - ${modul.name}` : "Rekap Ujian");

  const { data: programResponse, isLoading: isProgramLoading } = useProgram(programId);
  const program = programResponse?.data;

  const { data: apiResponse, isLoading: isExamsLoading } = useExams({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    modul_id: modulId,
    status: "published",
  });

  const examsData = useMemo(() => {
    if (apiResponse?.data && Array.isArray(apiResponse.data)) {
      return apiResponse.data.filter((e: Exam) => (e.status || "").toLowerCase() === "published");
    }
    return [];
  }, [apiResponse]);

  const handleOpenResults = (exam: Exam) => {
    navigate(`/rekap/exam/program/${programId}/modul/${modulId}/results/${exam.id}`);
  };

  const handleOpenDetail = (exam: Exam) => {
    // Navigate to exam detail if needed
    navigate(`/operasional/exam/program/${programId}/modul/${modulId}/detail/${exam.id}`);
  };

  const isHeaderLoading = isModulLoading || isProgramLoading;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/rekap/exam/program/${programId}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Rekap Ujian
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Daftar ujian dan rekapitulasi pada modul terpilih
          </p>
        </div>
      </div>

      {/* Context Banner */}
      {!isHeaderLoading && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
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
        <RekapExamTable
          data={examsData}
          onViewResults={handleOpenResults}
          onViewDetail={handleOpenDetail}
          onViewToken={(exam) => setSelectedExamForToken(exam)}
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
