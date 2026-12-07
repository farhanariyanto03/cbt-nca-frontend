import { useState } from "react";
import { Building2, Search } from "lucide-react";
import { useBimbels } from "@/features/master-data/bimbel/hooks/useBimbels";
import type { Bimbel } from "@/features/master-data/bimbel/types/bimbel.types";
import { BimbelSelectionCard } from "./BimbelSelectionCard";
import { SearchInput } from "@/components/ui/search-input";
import { useDebounce } from "@/hooks/useDebounce";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

interface BimbelSelectionScreenProps {
  featureTitle: string;
  description?: string;
  onSelect: (bimbel: Bimbel) => void;
}

export function BimbelSelectionScreen({
  featureTitle,
  description,
  onSelect,
}: BimbelSelectionScreenProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const { data: apiResponse, isLoading } = useBimbels({
    page: currentPage,
    per_page: pageSize,
    search: debouncedSearch || undefined,
  });

  const bimbels = apiResponse?.data ?? [];
  const meta = apiResponse?.meta;
  const lastPage = meta?.last_page ?? 1;

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    const maxVisible = 5;

    if (lastPage <= maxVisible) {
      for (let i = 1; i <= lastPage; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("ellipsis");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(lastPage - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < lastPage - 2) pages.push("ellipsis");
      if (lastPage > 1) pages.push(lastPage);
    }

    return pages;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/50 bg-linear-to-r from-blue-500/10 via-indigo-500/5 to-transparent p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20 shrink-0">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/80 px-2.5 py-0.5 rounded-md">
                  Superadmin Tenant View
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                Pilih Bimbingan Belajar
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {description ||
                  `Pilih lembaga bimbel di bawah ini untuk melihat dan mengelola data ${featureTitle}.`}
              </p>
            </div>
          </div>

          <div className="w-full md:w-72">
            <SearchInput
              autoFocus
              value={search}
              onChange={handleSearchChange}
              placeholder="Cari nama bimbel..."
            />
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    <div className="h-3 w-1/3 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  </div>
                </div>
                <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/60 rounded-md" />
              </div>
              <div className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
            </div>
          ))}
        </div>
      ) : bimbels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center flex flex-col items-center justify-center">
          <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Bimbel Tidak Ditemukan
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            {search
              ? `Tidak ada bimbel yang sesuai dengan kata kunci "${search}".`
              : "Belum ada data lembaga bimbel yang terdaftar di sistem."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {bimbels.map((bimbel) => (
            <BimbelSelectionCard
              key={bimbel.id}
              bimbel={bimbel}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="pt-2">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {getPageNumbers().map((pageNum, idx) =>
                pageNum === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      isActive={currentPage === pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className="cursor-pointer"
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage((p) => Math.min(lastPage, p + 1))}
                  className={
                    currentPage === lastPage
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
