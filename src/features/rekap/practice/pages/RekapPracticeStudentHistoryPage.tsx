import { useState, useMemo } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  User,
} from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
} from "@/components/ui/combobox";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { useRekapPracticeList } from "../hooks/useRekapPractice";
import { RekapPracticeDetailModal } from "../components/RekapPracticeDetailModal";
import { getStudentHistoryColumns } from "../components/table/student-history-columns";
import type { RekapPracticeItem } from "../types/rekap-practice.types";

export default function RekapPracticeStudentHistoryPage() {
  const { programId, modulId, profileId } = useParams<{
    programId: string;
    modulId: string;
    profileId: string;
  }>();
  const location = useLocation();
  const state = (location.state as { studentName?: string; studentPhone?: string } | null) || {};

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedPracticeId, setSelectedPracticeId] = useState<string | null>(null);

  const { data: programResponse } = useProgram(programId);
  const { data: modulResponse } = useModul(modulId);
  const program = programResponse?.data;
  const modul = modulResponse?.data;

  const { data: recapResponse, isLoading } = useRekapPracticeList({
    page: pageIndex + 1,
    per_page: pageSize,
    modul_id: modulId,
    profile_id: profileId,
    difficulty: difficultyFilter || undefined,
    status: statusFilter || undefined,
  });

  const items: RekapPracticeItem[] = recapResponse?.data ?? [];
  const stats = recapResponse?.stats;
  const meta = recapResponse?.meta;

  const studentName = state.studentName || items[0]?.student?.name || "Siswa";
  const studentPhone = state.studentPhone || items[0]?.student?.phone;

  usePageTitle(`Riwayat Latihan - ${studentName}`);

  const columns = useMemo(
    () =>
      getStudentHistoryColumns({
        pageIndex,
        pageSize,
        onSelectPractice: setSelectedPracticeId,
      }),
    [pageIndex, pageSize]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/rekap/practice/program/${programId}/modul/${modulId}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Riwayat Latihan Soal Siswa
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Semua sesi latihan soal yang pernah dikerjakan oleh {studentName}
          </p>
        </div>
      </div>

      {/* Student & Modul Info Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-tight">
              {studentName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
              {studentPhone && <span>{studentPhone} •</span>}
              <span>{modul?.name || "Modul"}</span>
              {program?.name && <span>• {program.name}</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Sesi
            </span>
            <BookOpen className="h-4 w-4 text-blue-500" />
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
              Rata-rata Nilai & Poin
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
              {stats?.average_score ?? 0}
            </p>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
              • {(stats?.average_points ?? 0).toLocaleString("id-ID")} Poin
            </span>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-56">
          <Combobox<{ value: string; label: string }>
            items={[
              { value: "", label: "Semua Tahap Kesulitan" },
              { value: "easy", label: "Tahap 1 • Mudah" },
              { value: "medium", label: "Tahap 2 • Sedang" },
              { value: "hard", label: "Tahap 3 • Sulit" },
              { value: "mixed", label: "Tantangan Campuran" },
            ]}
            value={
              [
                { value: "", label: "Semua Tahap Kesulitan" },
                { value: "easy", label: "Tahap 1 • Mudah" },
                { value: "medium", label: "Tahap 2 • Sedang" },
                { value: "hard", label: "Tahap 3 • Sulit" },
                { value: "mixed", label: "Tantangan Campuran" },
              ].find((o) => o.value === difficultyFilter) ?? {
                value: "",
                label: "Semua Tahap Kesulitan",
              }
            }
            onValueChange={(item) => {
              setDifficultyFilter(item?.value ?? "");
              setPageIndex(0);
            }}
            itemToStringLabel={(item) => item?.label ?? ""}
            itemToStringValue={(item) => item?.value ?? ""}
          >
            <ComboboxInput
              placeholder="Semua Tahap Kesulitan"
              showClear={Boolean(difficultyFilter)}
            />
            <ComboboxContent>
              <ComboboxList>
                <ComboboxEmpty>Tahap tidak ditemukan.</ComboboxEmpty>
                {[
                  { value: "", label: "Semua Tahap Kesulitan" },
                  { value: "easy", label: "Tahap 1 • Mudah" },
                  { value: "medium", label: "Tahap 2 • Sedang" },
                  { value: "hard", label: "Tahap 3 • Sulit" },
                  { value: "mixed", label: "Tantangan Campuran" },
                ].map((opt) => (
                  <ComboboxItem key={opt.value || "all"} value={opt}>
                    {opt.label}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="flex w-full sm:w-auto overflow-x-auto no-scrollbar rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 gap-1">
          {[
            { key: "", label: "Semua" },
            { key: "completed", label: "Selesai" },
            { key: "ongoing", label: "Berjalan" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPageIndex(0);
              }}
              className={`whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* DataTable Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rowCount={pageSize} />
            </div>
          ) : (
            <DataTable
              data={items}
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
              onRowClick={(item) => setSelectedPracticeId(item.id)}
            />
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <RekapPracticeDetailModal
        practiceId={selectedPracticeId}
        onClose={() => setSelectedPracticeId(null)}
      />
    </div>
  );
}
