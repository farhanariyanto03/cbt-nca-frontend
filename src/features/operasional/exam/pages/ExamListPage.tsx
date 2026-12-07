import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, ClipboardCheck } from "lucide-react";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { ExamProgramCard } from "../components/cards/ExamProgramCard";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";
import { SearchInput } from "@/components/ui/search-input";
import {
  useAdminBimbelFilter,
  BimbelSelectionScreen,
  ActiveBimbelBanner,
} from "@/components/bimbel-filter";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

export default function ExamListPage() {
  usePageTitle("Jadwal Ujian");
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("exams.list");

  const {
    isAdmin,
    selectedBimbel,
    bimbelId,
    shouldShowBimbelSelector,
    selectBimbel,
    resetBimbel,
  } = useAdminBimbelFilter();

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const { data: programsResponse, isLoading } = usePrograms({
    page: currentPage,
    per_page: pageSize,
    status: "active",
    search: debouncedSearch || undefined,
    bimbel_id: bimbelId,
  });

  const programs = programsResponse?.data ?? [];
  const meta = programsResponse?.meta;
  const total = meta?.total ?? programs.length;
  const lastPage = meta?.last_page ?? 1;

  const handleSearchChange = (value: string) => {
    setSearch(value);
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

      if (currentPage > 3) {
        pages.push("ellipsis");
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(lastPage - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < lastPage - 2) {
        pages.push("ellipsis");
      }

      pages.push(lastPage);
    }

    return pages;
  };

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar ujian." />;
  }

  if (shouldShowBimbelSelector) {
    return (
      <BimbelSelectionScreen
        featureTitle="Ujian CBT"
        onSelect={selectBimbel}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {isAdmin && selectedBimbel && (
        <ActiveBimbelBanner bimbel={selectedBimbel} onReset={resetBimbel} />
      )}

      {/* Page Header — same style as Bank Soal */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
          <ClipboardCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">Ujian</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pilih program untuk melihat dan mengelola jadwal ujian per modul
          </p>
        </div>
      </div>

      {/* Search */}
      <SearchInput
        value={search}
        onChange={handleSearchChange}
        placeholder="Cari program..."
      />

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-52 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 animate-pulse"
            />
          ))}
        </div>
      ) : programs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <GraduationCap className="h-8 w-8" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
              {search ? "Program tidak ditemukan" : "Belum ada program"}
            </p>
            <p className="text-[12px] text-slate-400 mt-0.5">
              {search ? "Coba kata kunci lain" : "Program akan muncul di sini setelah dibuat"}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Program Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {programs.map((program) => (
              <ExamProgramCard
                key={program.id}
                program={program}
                onClick={() => navigate(`/operasional/exam/program/${program.id}`)}
              />
            ))}
          </div>

          {/* Pagination or summary */}
          {lastPage > 1 ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Menampilkan{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {(currentPage - 1) * pageSize + 1}
                </span>{" "}
                -{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {Math.min(currentPage * pageSize, total)}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {total}
                </span>{" "}
                program
              </p>

              <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) setCurrentPage((p) => Math.max(1, p - 1));
                      }}
                      className={
                        currentPage <= 1
                          ? "pointer-events-none opacity-40 select-none"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>

                  {getPageNumbers().map((pageItem, idx) =>
                    pageItem === "ellipsis" ? (
                      <PaginationItem key={`ellipsis-${idx}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={pageItem}>
                        <PaginationLink
                          href="#"
                          isActive={pageItem === currentPage}
                          onClick={(e) => {
                            e.preventDefault();
                            setCurrentPage(pageItem);
                          }}
                          className="cursor-pointer text-xs"
                        >
                          {pageItem}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < lastPage) setCurrentPage((p) => Math.min(lastPage, p + 1));
                      }}
                      className={
                        currentPage >= lastPage
                          ? "pointer-events-none opacity-40 select-none"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          ) : (
            <p className="text-[11.5px] text-slate-400 text-center">
              {total} program ditemukan
            </p>
          )}
        </>
      )}
    </div>
  );
}
