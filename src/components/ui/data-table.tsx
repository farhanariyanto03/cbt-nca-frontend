"use client";

import React, { useState, useEffect } from "react";
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
} from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { PaginatedMeta } from "@/types/paginate.type";

// Custom Select Component for Pagination
const SelectContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
} | null>(null);

const Select = ({
  value,
  onValueChange,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
};

const SelectTrigger = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  const context = React.useContext(SelectContext);
  if (!context) return null;
  return (
    <button
      type="button"
      onClick={() => context.setOpen((prev) => !prev)}
      className={cn(
        "flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-[13px] text-slate-700 dark:text-slate-200 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer outline-none focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100",
        className
      )}
    >
      {children}
      <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-1" />
    </button>
  );
};

const SelectValue = () => {
  const context = React.useContext(SelectContext);
  if (!context) return null;
  return <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">{context.value}</span>;
};

const SelectContent = ({ children }: { children: React.ReactNode }) => {
  const context = React.useContext(SelectContext);
  if (!context || !context.open) return null;
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={() => context.setOpen(false)} />
      <div className="absolute left-0 bottom-full z-40 mb-1 w-full min-w-[75px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-lg">
        {children}
      </div>
    </>
  );
};

const SelectItem = ({
  value,
  children,
}: {
  value: string;
  children: React.ReactNode;
}) => {
  const context = React.useContext(SelectContext);
  if (!context) return null;
  const isSelected = context.value === value;
  return (
    <button
      type="button"
      onClick={() => {
        context.onValueChange(value);
        context.setOpen(false);
      }}
      className={cn(
        "flex w-full items-center justify-start rounded-lg px-2.5 py-1.5 text-[13px] transition cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100",
        isSelected && "bg-slate-50 dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-100"
      )}
    >
      {children}
    </button>
  );
};

// Custom Pagination Components
const Pagination = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <nav role="navigation" aria-label="pagination" className={cn("flex w-full justify-center", className)}>
    {children}
  </nav>
);

const PaginationContent = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <ul className={cn("flex flex-row items-center gap-1", className)}>
    {children}
  </ul>
);

const PaginationItem = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <li className={cn("", className)}>{children}</li>
);

const PaginationLink = ({
  children,
  isActive,
  onClick,
  className,
}: {
  children: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "h-9 w-9 rounded-xl border text-[13px] font-semibold transition-all inline-flex items-center justify-center cursor-pointer",
      isActive
        ? "border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60"
        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800",
      className
    )}
  >
    {children}
  </button>
);

const PaginationPrevious = ({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Go to previous page"
    className={cn(
      "h-9 px-3 gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium text-slate-600 dark:text-slate-300 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center cursor-pointer",
      className
    )}
  >
    <ChevronLeft className="h-4 w-4" />
    <span>Sebelumnya</span>
  </button>
);

const PaginationNext = ({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Go to next page"
    className={cn(
      "h-9 px-3 gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium text-slate-600 dark:text-slate-300 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center cursor-pointer",
      className
    )}
  >
    <span>Berikutnya</span>
    <ChevronRight className="h-4 w-4" />
  </button>
);

const PaginationEllipsis = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn("flex h-9 w-9 items-center justify-center text-slate-400", className)}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More pages</span>
  </span>
);

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** jumlah baris per halaman, default 10 */
  pageSize?: number;
  /** teks info footer kiri */
  totalLabel?: string;

  // Server-side pagination
  serverSide?: boolean;
  pageIndex?: number;
  pageCount?: number;
  totalRows?: number;
  meta?: PaginatedMeta;
  onPageChange?: (pageIndex: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  pageSize = 10,
  serverSide = false,
  pageIndex = 0,
  pageCount = 0,
  totalRows = 0,
  meta,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    state: serverSide
      ? { sorting, columnFilters, pagination: { pageIndex: meta ? meta.current_page - 1 : pageIndex, pageSize: meta ? meta.per_page : pageSize } }
      : { sorting, columnFilters },
    pageCount: serverSide ? (meta ? meta.last_page : pageCount) : undefined,
    manualPagination: serverSide,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: serverSide ? undefined : getPaginationRowModel(),
    initialState: serverSide ? undefined : {
      pagination: { pageSize },
    },
  });

  const activePageIndex = serverSide ? (meta ? meta.current_page - 1 : pageIndex) : table.getState().pagination.pageIndex;
  const activePageSize = serverSide ? (meta ? meta.per_page : pageSize) : table.getState().pagination.pageSize;
  const activePageCount = serverSide ? (meta ? meta.last_page : pageCount) : table.getPageCount();
  const totalCount = serverSide ? (meta ? meta.total : totalRows) : table.getFilteredRowModel().rows.length;

  const canPrevious = serverSide ? activePageIndex > 0 : table.getCanPreviousPage();
  const canNext = serverSide ? activePageIndex < activePageCount - 1 : table.getCanNextPage();

  // Auto-correct if activePageIndex is out of bounds (e.g. after changing pageSize or filtering)
  useEffect(() => {
    if (serverSide && meta && meta.last_page > 0 && activePageIndex >= meta.last_page) {
      onPageChange?.(Math.max(0, meta.last_page - 1));
    }
  }, [serverSide, meta, activePageIndex, onPageChange]);

  // Buat array nomor halaman yang ditampilkan
  const generatePageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (activePageCount <= 5) {
      for (let i = 0; i < activePageCount; i++) pages.push(i);
    } else {
      pages.push(0);
      if (activePageIndex > 2) pages.push("ellipsis");
      for (
        let i = Math.max(1, activePageIndex - 1);
        i <= Math.min(activePageCount - 2, activePageIndex + 1);
        i++
      ) {
        pages.push(i);
      }
      if (activePageIndex < activePageCount - 3) pages.push("ellipsis");
      pages.push(activePageCount - 1);
    }
    return pages;
  };

  return (
    <div className="flex flex-col">
      {/*  Table  */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow
                key={hg.id}
                className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
              >
                {hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="h-11 px-4 py-2 first:pl-6 last:pr-6 text-slate-700 dark:text-slate-300"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    "border-b border-slate-50 dark:border-slate-800/60 transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/40 text-slate-800 dark:text-slate-200",
                    onRowClick && "cursor-pointer"
                  )}
                  onClick={(e) => {
                    if (onRowClick) {
                      const target = e.target as HTMLElement;
                      if (
                        target.closest("button") ||
                        target.closest("a") ||
                        target.closest("input") ||
                        target.closest("select") ||
                        target.closest("[role='button']") ||
                        target.closest(".dropdown-menu")
                      ) {
                        return;
                      }
                      onRowClick(row.original);
                    }
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="px-4 py-3 first:pl-6 last:pr-6"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-16 text-center text-sm text-slate-400 dark:text-slate-500"
                >
                  Tidak ada data yang ditemukan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/*  Pagination  */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex w-full sm:w-auto flex-wrap items-center justify-between sm:justify-start gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">Tampilkan</span>
            <Select
              value={activePageSize.toString()}
              onValueChange={(value) => {
                const val = Number(value);
                if (serverSide) {
                  onPageChange?.(0);
                  onPageSizeChange?.(val);
                } else {
                  table.setPageIndex(0);
                  table.setPageSize(val);
                }
              }}
            >
              <SelectTrigger className="w-[75px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 sm:w-60">
            Menampilkan{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {totalCount === 0 || activePageIndex * activePageSize >= totalCount
                ? 0
                : activePageIndex * activePageSize + 1}
            </span>{" "}
            -{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {totalCount === 0 || activePageIndex * activePageSize >= totalCount
                ? 0
                : Math.min(
                    (activePageIndex + 1) * activePageSize,
                    totalCount
                  )}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {totalCount}
            </span>{" "}
            data
          </div>
        </div>

        <Pagination className="flex w-full sm:w-auto justify-center sm:justify-end overflow-x-auto max-w-full">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => {
                  if (serverSide) {
                    onPageChange?.(activePageIndex - 1);
                  } else {
                    table.previousPage();
                  }
                }}
                className={
                  !canPrevious
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:bg-slate-100"
                }
              />
            </PaginationItem>

            {generatePageNumbers().map((page, index) =>
              page === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => {
                      if (serverSide) {
                        onPageChange?.(page as number);
                      } else {
                        table.setPageIndex(page as number);
                      }
                    }}
                    isActive={activePageIndex === page}
                    className="cursor-pointer"
                  >
                    {(page as number) + 1}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() => {
                  if (serverSide) {
                    onPageChange?.(activePageIndex + 1);
                  } else {
                    table.nextPage();
                  }
                }}
                className={
                  !canNext
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:bg-slate-100"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
