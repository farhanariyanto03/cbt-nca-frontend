import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FileQuestion,
} from "lucide-react";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useExams } from "@/features/operasional/exam/hooks/useExams";
import { useDebounce } from "@/hooks/useDebounce";
import { SearchInput } from "@/components/ui/search-input";
import { getModulById, getExamsByModulId } from "../data/studentDummyData";
import { mapExamToStudentExam } from "../utils/examAdapter";
import { StudentExamHeader } from "../components/exam/StudentExamHeader";
import { StudentExamCard } from "../components/exam/StudentExamCard";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import type { Modul } from "@/features/master-data/modul/types/modul.type";
import type { StudentModul } from "../types/student.types";
import usePageTitle from "@/hooks/usePageTitle";

export function StudentModulExamListPage() {
  usePageTitle("Daftar Ujian")
  const { modulId } = useParams<{ modulId: string }>();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchQuery, 500);

  const { data: modulResponse, isLoading: isLoadingModul } = useModul(modulId);
  const modul = modulResponse?.data || (modulId ? getModulById(modulId) : undefined);

  const modulName = modul
    ? (modul as Modul).name || (modul as StudentModul).title
    : undefined;
  const programName = modul
    ? (modul as Modul).program?.name || (modul as StudentModul).category
    : undefined;

  // Fetch paginated published exams with search filter from real API
  const { data: examsResponse, isLoading: isLoadingExams } = useExams({
    modul_id: modulId,
    page,
    per_page: pageSize,
    status: "published",
    search: debouncedSearch || undefined,
  });

  const exams = useMemo(() => {
    if (examsResponse?.data && Array.isArray(examsResponse.data) && examsResponse.data.length > 0) {
      return examsResponse.data
        .filter((item) => !item.status || item.status.toLowerCase() === "published")
        .map((item) =>
          mapExamToStudentExam(item, modulName, programName)
        );
    }
    // Fallback if no backend exams returned yet
    return modulId ? getExamsByModulId(modulId) : [];
  }, [examsResponse, modulName, programName, modulId]);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const matchSearch =
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus =
        selectedStatus === "all" || exam.status === selectedStatus;
      return matchSearch && matchStatus;
    });
  }, [exams, searchQuery, selectedStatus]);

  const meta = examsResponse?.meta;
  const total = meta?.total ?? exams.length;
  const lastPage = meta?.last_page ?? Math.max(1, Math.ceil(total / pageSize));
  const currentPage = meta?.current_page ?? page;

  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (lastPage <= 5) {
      for (let i = 1; i <= lastPage; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("ellipsis");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(lastPage - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < lastPage - 2) pages.push("ellipsis");
      pages.push(lastPage);
    }
    return pages;
  };

  const isLoading = isLoadingModul || isLoadingExams;

  if (isLoading) {
    return (
      <div className="w-full space-y-6 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-10 w-full bg-slate-100 dark:bg-slate-800 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!modul) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center">
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Modul tidak ditemukan
        </p>
        <button
          onClick={() => navigate("/student/dashboard")}
          className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Kembali ke Daftar Modul
        </button>
      </div>
    );
  }

  const statusFilters = [
    { key: "all", label: "Semua Ujian", count: exams.length },
    {
      key: "available",
      label: "Tersedia",
      count: exams.filter((e) => e.status === "available").length,
    },
    {
      key: "ongoing",
      label: "Sedang Berlangsung",
      count: exams.filter((e) => e.status === "ongoing").length,
    },
    {
      key: "completed",
      label: "Selesai",
      count: exams.filter((e) => e.status === "completed").length,
    },
    {
      key: "expired",
      label: "Waktu Habis",
      count: exams.filter((e) => e.status === "expired").length,
    },
    {
      key: "locked",
      label: "Terkunci",
      count: exams.filter((e) => e.status === "locked").length,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/*  Modul Header & Breadcrumb  */}
      <StudentExamHeader modul={modul} />

      {/*  Exam List Section  */}
      <div className="space-y-4">
        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {statusFilters.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  setSelectedStatus(tab.key);
                  setPage(1);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedStatus === tab.key
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.2 text-[10px] ${
                    selectedStatus === tab.key
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="w-full sm:w-96 shrink-0">
            <SearchInput
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setPage(1);
              }}
              placeholder="Cari ujian..."
              className="py-2 text-xs"
              autoFocus
            />
          </div>
        </div>

        {/* Exams Grid */}
        {filteredExams.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExams.map((exam) => (
                <StudentExamCard
                  key={exam.id}
                  exam={exam}
                  onSelectExam={(selected) => {
                    const isUpcoming =
                      selected.status === "locked" && Boolean(selected.startDate);
                    if (selected.status === "locked" && !isUpcoming) return;
                    navigate(`/student/modul/${modul.id}/exam/${selected.id}`);
                  }}
                />
              ))}
            </div>

            {/* Pagination Component */}
            {lastPage > 1 ? (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
                  Menampilkan{" "}
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {(currentPage - 1) * pageSize + 1}
                  </span>{" "}
                  -{" "}
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {Math.min(currentPage * pageSize, total)}
                  </span>{" "}
                  dari{" "}
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {total}
                  </span>{" "}
                  ujian
                </p>

                <Pagination className="mx-0 w-auto justify-center sm:justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (currentPage > 1) setPage((p) => Math.max(1, p - 1));
                        }}
                        className={
                          currentPage <= 1
                            ? "pointer-events-none opacity-40 select-none cursor-not-allowed"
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
                              setPage(pageItem);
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
                          if (currentPage < lastPage) setPage((p) => Math.min(lastPage, p + 1));
                        }}
                        className={
                          currentPage >= lastPage
                            ? "pointer-events-none opacity-40 select-none cursor-not-allowed"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            ) : (
              <p className="text-center text-xs text-slate-400 dark:text-slate-500 pt-2">
                Menampilkan {filteredExams.length} ujian
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
              <FileQuestion className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Tidak Ada Ujian yang Sesuai
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm">
              Tidak ada data ujian untuk filter status ini atau hasil pencarian "{searchQuery}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentModulExamListPage;



