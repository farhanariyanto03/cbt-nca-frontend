import { useMemo } from "react";
import { ArrowLeftRight, X } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { DatePickerInput } from "@/components/ui/date-picker";
import type { CashFlow } from "../../types/cash-flow.types";
import { getCashFlowColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";

interface CashFlowTableProps {
  data: CashFlow[];
  onView: (item: CashFlow) => void;
  onEdit: (item: CashFlow) => void;
  onDelete: (item: CashFlow) => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
  dateFilter: string;
  onDateFilterChange: (date: string) => void;
}

export function CashFlowTable({
  data,
  onView,
  onEdit,
  onDelete,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}: CashFlowTableProps) {
  const columns = useMemo(
    () => getCashFlowColumns(onView, onEdit, onDelete),
    [onView, onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      <Card
        id="cash-flow-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            {/* Header Title */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <ArrowLeftRight className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Buku Kas & Mutasi Keuangan
                </CardTitle>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                  Pencatatan kas masuk, pengeluaran operasional, serta mutasi otomatis dari tagihan bimbel
                </CardDescription>
              </div>
            </div>

            {/* Filter Toolbar Area: Search & Date Filter Only */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1">
                <SearchInput
                  autoFocus
                  value={search}
                  onChange={onSearchChange}
                  placeholder="Cari keterangan, nomor referensi, catatan transaksi..."
                  className="h-11"
                />
              </div>

              {/* Filter Tanggal */}
              <div className="w-full sm:w-60 shrink-0">
                <DatePickerInput
                  value={dateFilter}
                  onChange={onDateFilterChange}
                  placeholder="Filter Tanggal Transaksi..."
                  className="h-11 text-[13px] rounded-xl"
                  inputClassName="h-11"
                />
              </div>

              {dateFilter && (
                <button
                  type="button"
                  onClick={() => onDateFilterChange("")}
                  title="Hapus filter tanggal"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all cursor-pointer shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reset Tanggal</span>
                </button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={data}
            serverSide={true}
            pageIndex={pageIndex}
            pageSize={pageSize}
            meta={meta}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </CardContent>
      </Card>
    </div>
  );
}
