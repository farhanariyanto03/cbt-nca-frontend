import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Exam } from "@/features/operasional/exam/types/exam.type";
import { getRekapExamColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";

type RekapExamTableProps = {
  data: Exam[];
  onViewResults?: (exam: Exam) => void;
  onViewToken?: (exam: Exam) => void;
  onViewDetail?: (exam: Exam) => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
};

export function RekapExamTable({
  data,
  onViewResults,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
}: RekapExamTableProps) {
  const columns = useMemo(
    () => getRekapExamColumns(onViewResults),
    [onViewResults]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Table Card */}
      <Card
        id="rekap-exam-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Daftar Ujian
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Daftar ujian pada modul ini untuk melihat rekapitulasi data dan pelaksanaan
                  </CardDescription>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={onSearchChange}
                placeholder="Cari berdasarkan nama ujian..."
              />
            </div>
          </div>
        </CardHeader>

        {/* CardContent: DataTable */}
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
          />
        </CardContent>
      </Card>
    </div>
  );
}
