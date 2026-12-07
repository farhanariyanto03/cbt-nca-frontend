import { useState, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Clock,
  GraduationCap,
  Trophy,
  User,
  Users,
} from "lucide-react";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { useRekapPracticeStudents } from "../hooks/useRekapPractice";
import type { RekapPracticeStudentSummary } from "../types/rekap-practice.types";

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

export default function RekapPracticeStudentsPage() {
  const { programId, modulId } = useParams<{
    programId: string;
    modulId: string;
  }>();
  const navigate = useNavigate();

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const { data: programResponse } = useProgram(programId);
  const { data: modulResponse } = useModul(modulId);
  const program = programResponse?.data;
  const modul = modulResponse?.data;

  usePageTitle(modul ? `Siswa Latihan - ${modul.name}` : "Siswa Latihan Soal");

  const { data: studentsResponse, isLoading } = useRekapPracticeStudents(modulId, {
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const students = studentsResponse?.data ?? [];
  const meta = studentsResponse?.meta;
  const totalStudents = meta?.total ?? students.length;

  const columns = useMemo<ColumnDef<RekapPracticeStudentSummary>[]>(
    () => [
      {
        accessorKey: "name",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Siswa
          </span>
        ),
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                <User className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-slate-100 block text-xs">
                  {s.name}
                </span>
                {s.phone && (
                  <span className="text-[11px] text-slate-400">{s.phone}</span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "total_sessions",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Total Latihan
          </span>
        ),
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div className="inline-flex items-center gap-1.5 text-xs">
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {s.total_sessions}x
              </span>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                ({s.completed_sessions} selesai)
              </span>
              {s.ongoing_sessions > 0 && (
                <span className="rounded-md bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  {s.ongoing_sessions} berjalan
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "best_score",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Skor Terbaik
          </span>
        ),
        cell: ({ row }) => {
          const s = row.original;
          return s.best_score !== null ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <Trophy className="h-3.5 w-3.5" />
              {s.best_score}%
            </span>
          ) : (
            <span className="text-xs text-slate-400">-</span>
          );
        },
      },
      {
        accessorKey: "average_score",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Rata-rata Skor
          </span>
        ),
        cell: ({ row }) => {
          const s = row.original;
          return (
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {s.average_score !== null ? `${s.average_score}%` : "-"}
            </span>
          );
        },
      },
      {
        accessorKey: "last_practiced_at",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Aktivitas Terakhir
          </span>
        ),
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(row.original.last_practiced_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => null,
        cell: ({ row }) => {
          const s = row.original;
          return (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(
                    `/rekap/practice/program/${programId}/modul/${modulId}/student/${s.profile_id}`,
                    { state: { studentName: s.name, studentPhone: s.phone } }
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Riwayat</span>
                <ChevronRight className="h-3.5 w-3.5 text-blue-500" />
              </button>
            </div>
          );
        },
      },
    ],
    [navigate, programId, modulId]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/rekap/practice/program/${programId}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Daftar Siswa Latihan Soal
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Klik siswa untuk melihat seluruh riwayat latihan soal yang pernah dikerjakan
          </p>
        </div>
      </div>

      {/* Modul Banner */}
      {modul && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-tight">
                {modul.name}
              </h2>
              {program?.name && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>{program.name}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
              <Users className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <span>{totalStudents} Siswa Mengerjakan</span>
          </div>
        </div>
      )}

      {/* Search */}
      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPageIndex(0);
        }}
        placeholder="Cari nama siswa atau nomor telepon..."
      />

      {/* DataTable Card */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rowCount={pageSize} />
            </div>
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
              onRowClick={(s) =>
                navigate(
                  `/rekap/practice/program/${programId}/modul/${modulId}/student/${s.profile_id}`,
                  { state: { studentName: s.name, studentPhone: s.phone } }
                )
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
