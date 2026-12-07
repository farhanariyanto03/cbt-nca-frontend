import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  FileSpreadsheet,
  Download,
  Loader2,
} from "lucide-react";
import { showSuccessToast, showErrorToast } from "@/components/ui/sweet-alert";
import { downloadExamResults } from "../services/rekap.service";
import { useExam } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { useRekapExamStudents } from "../hooks/useRekap";
import { StudentAnswersModal } from "../components/modal/StudentAnswersModal";
import { ExamDetailBanner } from "@/features/operasional/exam-question/components/ExamDetailBanner";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";
import { PendingEssayAlertBanner } from "../components/results/PendingEssayAlertBanner";
import {
  RekapResultsSummaryCards,
  type RekapSummaryStats,
} from "../components/results/RekapResultsSummaryCards";
import { getRekapResultsColumns } from "../components/results/RekapResultsColumns";

export default function RekapExamResultsPage() {
  const { programId, modulId, examId } = useParams<{
    programId: string;
    modulId: string;
    examId: string;
  }>();

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  // Selected student for answers modal
  const [selectedStudentForAnswers, setSelectedStudentForAnswers] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Export results loading state
  const [isExporting, setIsExporting] = useState(false);

  // Queries
  const { data: examResponse, isLoading: isExamLoading } = useExam(examId || undefined);
  const exam = examResponse?.data;
  usePageTitle(exam ? `Hasil Siswa - ${exam.title}` : "Hasil Ujian Siswa");

  const { data: modulResponse } = useModul(modulId || undefined);
  const modul = modulResponse?.data || exam?.modul;

  const { data: programResponse } = useProgram(programId || undefined);
  const program = programResponse?.data || exam?.program;

  const {
    data: studentsResponse,
    isLoading: isStudentsLoading,
  } = useRekapExamStudents(examId, {
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const students = useMemo(() => studentsResponse?.data || [], [studentsResponse]);
  const meta = studentsResponse?.meta;

  // Query all students for overall exam summary statistics (all: true)
  const { data: allStudentsResponse } = useRekapExamStudents(examId, {
    all: true,
  });

  const allStudents = useMemo(
    () => allStudentsResponse?.data || students,
    [allStudentsResponse, students]
  );

  // Stats calculation across all students in the exam
  const summaryStats = useMemo<RekapSummaryStats>(() => {
    let completed = 0;
    let inProgress = 0;
    let notStarted = 0;
    let totalScore = 0;
    let maxScore = 0;

    allStudents.forEach((s) => {
      const status = s.status?.toLowerCase() || "";
      const isCompleted = status === "completed" || status === "finished" || Boolean(s.finished_at);
      const isInProgress = !isCompleted && (status === "in_progress" || status === "ongoing" || Boolean(s.started_at));

      if (isCompleted) {
        completed++;
        const score = Number(s.score || 0);
        totalScore += score;
        if (score > maxScore) maxScore = score;
      } else if (isInProgress) {
        inProgress++;
      } else {
        notStarted++;
      }
    });

    const avgScore = completed > 0 ? (totalScore / completed).toFixed(1) : "0";

    return {
      total: meta?.total ?? allStudents.length,
      completed,
      inProgress,
      notStarted,
      avgScore,
      maxScore,
    };
  }, [allStudents, meta]);

  // Pending essay grading count across all students in the exam
  const pendingEssayCount = useMemo(() => {
    const fromExam = Number(exam?.pending_essay_count ?? 0);
    const fromStudents = allStudents.reduce((acc, s) => acc + (s.pending_essay_count || 0), 0);
    return Math.max(fromExam, fromStudents);
  }, [exam, allStudents]);

  // Handle Export / Download Results
  const handleExport = async () => {
    if (!examId) return;
    try {
      setIsExporting(true);
      const safeTitle = exam?.title
        ? exam.title.replace(/[/\\?%*:|"<>]/g, "_")
        : examId;
      await downloadExamResults(examId, `hasil-ujian-${safeTitle}.xlsx`);
      showSuccessToast("Hasil ujian berhasil diunduh");
    } catch (error: any) {
      let message = "Gagal mengunduh hasil ujian";
      if (error?.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const json = JSON.parse(text);
          if (json.message) message = json.message;
        } catch {
          // ignore parsing error
        }
      } else if (error?.response?.data?.message) {
        message = error.response.data.message;
      }
      showErrorToast(message);
    } finally {
      setIsExporting(false);
    }
  };

  // Columns definition
  const columns = useMemo(
    () =>
      getRekapResultsColumns({
        onSelectStudent: (student) => setSelectedStudentForAnswers(student),
      }),
    []
  );

  const backUrl = `/rekap/exam/program/${programId}/modul/${modulId}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Hasil Ujian Siswa
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {exam?.title
              ? `Rekapitulasi perolehan nilai dan lembar jawaban siswa pada ujian "${exam.title}"`
              : "Rekapitulasi nilai dan lembar jawaban siswa"}
          </p>
        </div>
      </div>

      {/* Exam Detail Banner */}
      {!isExamLoading && exam && (
        <ExamDetailBanner exam={exam} modul={modul} program={program} />
      )}

      {/* Alert Banner jika ada esai yang belum dinilai */}
      <PendingEssayAlertBanner pendingCount={pendingEssayCount} />

      {/* Summary Cards */}
      <RekapResultsSummaryCards
        summaryStats={summaryStats}
        pendingEssayCount={pendingEssayCount}
      />

      {/* Table Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Daftar Siswa & Nilai
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Klik tombol "Lihat Jawaban" pada siswa untuk melihat detail lembar jawaban dan pembahasan
                  </CardDescription>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white px-3.5 py-2 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>{isExporting ? "Mengunduh..." : "Download Hasil Ujian"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPageIndex(0);
                }}
                placeholder="Cari siswa berdasarkan nama atau email..."
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isStudentsLoading ? (
            <TableSkeleton rowCount={pageSize} />
          ) : (
            <DataTable
              data={students}
              columns={columns}
              serverSide={true}
              pageIndex={pageIndex}
              onPageChange={setPageIndex}
              pageSize={pageSize}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageIndex(0);
              }}
              meta={meta}
            />
          )}
        </CardContent>
      </Card>

      {/* Student Answers Modal */}
      <StudentAnswersModal
        isOpen={Boolean(selectedStudentForAnswers)}
        onClose={() => setSelectedStudentForAnswers(null)}
        examStudentId={selectedStudentForAnswers?.id ?? null}
        studentName={selectedStudentForAnswers?.name}
        examId={examId}
      />
    </div>
  );
}
