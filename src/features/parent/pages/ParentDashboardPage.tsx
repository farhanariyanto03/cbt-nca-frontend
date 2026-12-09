import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuthStore } from "@/store/auth.store";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { StudentAnswersModal } from "@/features/rekap/exam/components/modal/StudentAnswersModal";
import { useParentExamRecap } from "../hooks/useParent";
import { getParentExamColumns } from "../components/table/parent-exam-columns";
import type { ParentExamRecapItem } from "../types/parent.types";

export function ParentDashboardPage() {
  usePageTitle("Rekap Ujian Anak");
  const { user } = useAuthStore();
  const children = user?.profile?.students ?? [];

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [selectedExamItem, setSelectedExamItem] =
    useState<ParentExamRecapItem | null>(null);

  const { data: examResponse, isLoading } = useParentExamRecap({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    student_id: selectedStudentId || undefined,
  });

  const items: ParentExamRecapItem[] = examResponse?.data ?? [];
  const stats = examResponse?.stats;
  const meta = examResponse?.meta;

  const columns = useMemo(
    () =>
      getParentExamColumns({
        pageIndex,
        pageSize,
        onSelectExamStudent: setSelectedExamItem,
      }),
    [pageIndex, pageSize]
  );

  const parentName = user?.profile?.name || user?.name || "Orang Tua";

  return (
    <div className="w-full space-y-6">
      {/* Hero Banner - Matching StudentDashboardPage aesthetic */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                <Users className="h-3.5 w-3.5" />
                Portal Orang Tua / Wali
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100">
              Halo, {parentName} — Rekap Ujian Anak
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Pantau perkembangan nilai ujian, status pengerjaan, dan rincian jawaban putra-putri Anda secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Siswa Terhubung
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {children.length} Siswa
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Ujian Selesai
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {stats?.completed_sessions ?? 0} Sesi
              </span>
            </div>
          </div>
        </div>

        {/* Child Filter Pills */}
        {children.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mr-1">
              Filter Anak:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedStudentId("");
                setPageIndex(0);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedStudentId === ""
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              Semua Anak
            </button>
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(child.id);
                  setPageIndex(0);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedStudentId === child.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {child.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Sesi Ujian
            </span>
            <ClipboardCheck className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-slate-100">
            {stats?.total_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Selesai
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats?.completed_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sedang Berjalan
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-amber-600 dark:text-amber-400">
            {stats?.ongoing_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Rata-rata Nilai
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {stats?.average_score ?? 0}
          </p>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPageIndex(0);
            }}
            placeholder="Cari nama ujian atau siswa..."
            className="py-2 text-xs"
            autoFocus={false}
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0 overflow-hidden">
          <CardContent className="p-0">
            <DataTable
              columns={columns}
              data={items}
              serverSide={true}
              pageIndex={pageIndex}
              pageSize={pageSize}
              meta={meta}
              onPageChange={setPageIndex}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageIndex(0);
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Modal Detail Jawaban Ujian */}
      <StudentAnswersModal
        isOpen={Boolean(selectedExamItem)}
        onClose={() => setSelectedExamItem(null)}
        examStudentId={selectedExamItem?.id ?? null}
        studentName={
          selectedExamItem?.student?.name ||
          selectedExamItem?.profile?.name ||
          "Siswa"
        }
        examId={selectedExamItem?.exam_id}
      />
    </div>
  );
}

export default ParentDashboardPage;
