import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Users,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  XCircle,
  User,
} from "lucide-react";
import type { ExamAvailableStudent } from "../types/exam-student.types";
import type { PaginatedMeta } from "@/types/paginate.type";

type ExamStudentTableProps = {
  data: ExamAvailableStudent[];
  selectedProfileIds: Set<string>;
  onToggleStudent: (profileId: string, isChecked: boolean) => void;
  onToggleAllCurrentPage: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  totalSelectedCount: number;
};

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function ExamStudentTable({
  data,
  selectedProfileIds,
  onToggleStudent,
  onToggleAllCurrentPage,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
}: ExamStudentTableProps) {
  const isAllCurrentPageSelected =
    data.length > 0 &&
    data.every((student) => selectedProfileIds.has(student.profile_id));
  const isSomeCurrentPageSelected =
    data.some((student) => selectedProfileIds.has(student.profile_id)) &&
    !isAllCurrentPageSelected;

  const columns = useMemo<ColumnDef<ExamAvailableStudent>[]>(() => {
    return [
      {
        id: "select",
        header: () => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={isAllCurrentPageSelected}
              onCheckedChange={onToggleAllCurrentPage}
              aria-label="Pilih semua siswa di halaman ini"
              className="cursor-pointer"
            />
          </div>
        ),
        cell: ({ row }) => {
          const student = row.original;
          const isChecked = selectedProfileIds.has(student.profile_id);

          return (
            <div
              className="flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Checkbox
                checked={isChecked}
                onCheckedChange={(checked) =>
                  onToggleStudent(student.profile_id, Boolean(checked))
                }
                aria-label={`Pilih ${student.name}`}
                className="cursor-pointer"
              />
            </div>
          );
        },
      },
      {
        accessorKey: "name",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Siswa
          </span>
        ),
        cell: ({ row }) => {
          const student = row.original;
          const initial = student.name ? student.name.charAt(0).toUpperCase() : "?";
          const isChecked = selectedProfileIds.has(student.profile_id);

          return (
            <div className="flex items-center gap-3 min-w-[240px]">
              {/* Avatar Initial */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-sm transition ${
                  isChecked
                    ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {initial}
              </div>

              {/* Name & Contact */}
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm leading-tight">
                  {student.name}
                </span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                  {student.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[180px]">{student.email}</span>
                    </span>
                  )}
                  {student.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                      <span>{student.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "gender",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Jenis Kelamin
          </span>
        ),
        cell: ({ row }) => {
          const gender = row.original.gender?.toLowerCase();
          const isMale = gender === "male" || gender === "laki-laki" || gender === "l";

          return (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                isMale
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/50"
                  : "bg-pink-50 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 border border-pink-200/60 dark:border-pink-900/50"
              }`}
            >
              <User className="h-3 w-3" />
              {isMale ? "Laki-laki" : "Perempuan"}
            </span>
          );
        },
      },
      {
        accessorKey: "program_student_status",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Status Program
          </span>
        ),
        cell: ({ row }) => {
          const status = (
            row.original.program_student_status ||
            row.original.profile?.status ||
            "active"
          ).toLowerCase();
          const isActive = status === "active";

          return (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                  : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {isActive ? "Aktif" : status}
            </span>
          );
        },
      },
      {
        id: "access_status",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Akses Ujian
          </span>
        ),
        cell: ({ row }) => {
          const student = row.original;
          const isChecked = selectedProfileIds.has(student.profile_id);

          return (
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                isChecked
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                  : "bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700"
              }`}
            >
              {isChecked ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Diberi Akses
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5 text-slate-400" />
                  Belum Ada Akses
                </>
              )}
            </span>
          );
        },
      },
      {
        accessorKey: "joined_at",
        header: () => (
          <span className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
            Bergabung
          </span>
        ),
        cell: ({ row }) => {
          const joinedAt = row.original.joined_at;
          return (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{formatDate(joinedAt)}</span>
            </div>
          );
        },
      },
    ];
  }, [
    selectedProfileIds,
    isAllCurrentPageSelected,
    isSomeCurrentPageSelected,
    onToggleAllCurrentPage,
    onToggleStudent,
  ]);

  return (
    <Card
      id="exam-student-table-card"
      className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
    >
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Daftar Ketersediaan Siswa
              </CardTitle>
              <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                Centang siswa yang diizinkan mengikuti ujian ini. Siswa yang tidak dicentang tidak akan dapat mengakses ujian.
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <DataTable
          data={data}
          columns={columns}
          serverSide={true}
          pageIndex={pageIndex}
          onPageChange={onPageChange}
          pageSize={pageSize}
          onPageSizeChange={onPageSizeChange}
          meta={meta}
          onRowClick={(student) => {
            onToggleStudent(student.profile_id, !selectedProfileIds.has(student.profile_id));
          }}
        />
      </CardContent>
    </Card>
  );
}
