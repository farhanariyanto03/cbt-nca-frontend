import { useMemo } from "react";
import { Plus, MessageSquareQuote } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { Testimonial } from "../../types/testimonial.type";
import { getTestimonialColumns } from "./columns";
import type { PaginatedMeta } from "@/types/paginate.type";
import { useHasPermission } from "@/hooks/useHasPermission";

type TestimonialTableProps = {
  data: Testimonial[];
  onEdit: (testimonial: Testimonial) => void;
  onDelete: (testimonial: Testimonial) => void;
  onCreate?: () => void;
  pageIndex: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  meta?: PaginatedMeta;
  search: string;
  onSearchChange: (search: string) => void;
};

export function TestimonialTable({
  data,
  onEdit,
  onDelete,
  onCreate,
  pageIndex,
  onPageChange,
  pageSize,
  onPageSizeChange,
  meta,
  search,
  onSearchChange,
}: TestimonialTableProps) {
  const { hasPermission } = useHasPermission();
  const canCreate = hasPermission("testimonials.create");

  const columns = useMemo(
    () => getTestimonialColumns(onEdit, onDelete),
    [onEdit, onDelete]
  );

  return (
    <div className="flex flex-col gap-6">
      <Card
        id="testimonial-table-card"
        className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0"
      >
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0 border border-indigo-100 dark:border-indigo-900/50">
                  <MessageSquareQuote className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    Testimoni
                  </CardTitle>
                  <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
                    Kelola testimoni siswa, orang tua, dan alumni bimbel
                  </CardDescription>
                </div>
              </div>
              {canCreate && onCreate && (
                <button
                  type="button"
                  onClick={onCreate}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-[13px] font-semibold text-white transition-all hover:bg-blue-500 active:scale-[0.98] cursor-pointer w-full sm:w-auto shrink-0 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Testimoni
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SearchInput
                autoFocus
                value={search}
                onChange={onSearchChange}
                placeholder="Cari berdasarkan nama atau isi testimoni..."
              />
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
