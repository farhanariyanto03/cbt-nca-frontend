import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Banknote, Plus } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Payroll, PayrollStatus } from "../../types/payroll.types";
import { getPayrollColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";

export interface PayrollTableProps {
  data: Payroll[];
  meta?: PaginatedMeta;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  search: string;
  onSearchChange: (search: string) => void;
  statusFilter?: PayrollStatus | "all";
  onStatusFilterChange?: (status: PayrollStatus | "all") => void;
  onPay?: (payroll: Payroll) => void;
  onEditAdjustment?: (payroll: Payroll) => void;
  onDelete?: (payroll: Payroll) => void;
}

export function PayrollTable({
  data,
  meta,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  search,
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  onPay,
  onEditAdjustment,
  onDelete,
}: PayrollTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("payrolls.create");
  const canUpdate = hasPermission("payrolls.update");
  const canPay = hasPermission("payrolls.pay");
  const canDelete = hasPermission("payrolls.delete");

  const columns = useMemo(
    () =>
      getPayrollColumns({
        onPay,
        onEditAdjustment,
        onDelete,
        canPay,
        canUpdate,
        canDelete,
      }),
    [onPay, onEditAdjustment, onDelete, canPay, canUpdate, canDelete]
  );

  return (
    <Card
      id="payroll-table-card"
      className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
    >
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <Banknote className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Honor & Slip Gaji Tentor
                </CardTitle>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                  Kelola perhitungan gaji tentor pro-rata berbasis jam mengajar yang telah disetujui (Approved)
                </CardDescription>
              </div>
            </div>

            {canCreate && (
              <Link
                to="/administrasi/payrolls/generate"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer w-full sm:w-auto shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Slip Gaji</span>
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={onSearchChange}
                placeholder="Cari no. payroll / nama tentor..."
              />
            </div>

            {onStatusFilterChange && (
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 p-1 bg-slate-50 dark:bg-slate-900/60 text-xs">
                  {(["all", "draft", "paid"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onStatusFilterChange(st)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer text-xs ${
                        statusFilter === st
                          ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-bold"
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                      }`}
                    >
                      {st === "all" ? "Semua" : st === "paid" ? "Lunas" : "Draft"}
                    </button>
                  ))}
                </div>
              </div>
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
          pageCount={meta?.last_page ?? 1}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </CardContent>
    </Card>
  );
}
