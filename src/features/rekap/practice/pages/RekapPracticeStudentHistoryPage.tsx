import { useState, useMemo } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Star,
  TrendingUp,
  User,
} from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { PRACTICE_DIFFICULTY_META } from "@/features/student/types/practice.types";
import { useRekapPracticeList } from "../hooks/useRekapPractice";
import { RekapPracticeDetailModal } from "../components/RekapPracticeDetailModal";
import type { RekapPracticeItem } from "../types/rekap-practice.types";

const formatDate = (val?: string | null) => {
  if (!val) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(val));
  } catch {
    return val;
  }
};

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

  const columns = useMemo<ColumnDef<RekapPracticeItem>[]>(
    () => [
      {
        id: "no",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            No
          </span>
        ),
        cell: ({ row }) => (
          <span className="text-xs text-slate-400 font-mono">
            {pageIndex * pageSize + row.index + 1}
          </span>
        ),
      },
      {
        accessorKey: "difficulty",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Tahapan
          </span>
        ),
        cell: ({ row }) => {
          const item = row.original;
          const diffMeta =
            PRACTICE_DIFFICULTY_META[item.difficulty] ||
            PRACTICE_DIFFICULTY_META.easy;
          return (
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap ${diffMeta.badgeClass}`}
            >
              {diffMeta.label}
            </span>
          );
        },
      },
      {
        id: "result",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Hasil Jawaban
          </span>
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
              <span className="text-slate-700 dark:text-slate-300">
                {item.total_questions} Soal
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                • {item.correct_count} Benar
              </span>
              <span className="text-rose-600 dark:text-rose-400">
                • {item.wrong_count} Salah
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "score",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Skor
          </span>
        ),
        cell: ({ row }) => {
          const item = row.original;
          const isCompleted = item.status === "completed";
          return isCompleted ? (
            <div className="inline-flex flex-col items-start gap-0.5">
              <span
                className={`text-sm font-black ${
                  item.is_passed
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {item.score}%
              </span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-2.5 w-2.5 ${
                      s <= item.stars
                        ? "fill-amber-400 text-amber-500"
                        : "text-slate-200 dark:text-slate-700"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-400">
              <Clock className="h-3 w-3 animate-pulse" />
              Berjalan
            </span>
          );
        },
      },
      {
        id: "time",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Waktu Pengerjaan
          </span>
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {formatDate(item.finished_at || item.started_at || item.created_at)}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: () => null,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPracticeId(item.id);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5 text-blue-500" />
                <span>Detail Jawaban</span>
              </button>
            </div>
          );
        },
      },
    ],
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
              Rata-rata Skor
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {stats?.average_score ?? 0}%
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <select
          value={difficultyFilter}
          onChange={(e) => {
            setDifficultyFilter(e.target.value);
            setPageIndex(0);
          }}
          className="h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
        >
          <option value="">Semua Tahap Kesulitan</option>
          <option value="easy">Tahap 1 • Mudah</option>
          <option value="medium">Tahap 2 • Sedang</option>
          <option value="hard">Tahap 3 • Sulit</option>
          <option value="mixed">Tantangan Campuran</option>
        </select>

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
