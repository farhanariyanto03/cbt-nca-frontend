import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Users,
} from "lucide-react";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { useModuls } from "@/features/master-data/modul/hooks/useModuls";
import { ExamModulCard } from "../components/cards/ExamModulCard";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import { SearchInput } from "@/components/ui/search-input";
import { usePageTitle } from "@/hooks/usePageTitle";

export default function ExamModulPage() {
  const { programId } = useParams<{ programId: string }>();
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canList = hasPermission("exams.list");
  const canCreate = hasPermission("exams.create");

  const [search, setSearch] = useState("");

  const { data: programResponse, isLoading: isProgramLoading } = useProgram(programId);
  const program = programResponse?.data;
  usePageTitle(program ? `Modul Ujian - ${program.name}` : "Modul Ujian");

  const { data: modulsResponse, isLoading: isModulsLoading } = useModuls({
    all: true,
    program_id: programId,
  });
  const moduls = modulsResponse?.data ?? [];

  const filteredModuls = moduls.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  if (!canList) {
    return <NoPermission description="Anda tidak memiliki izin untuk melihat daftar ujian." />;
  }

  const isLoading = isProgramLoading || isModulsLoading;

  return (
    <div className="flex flex-col gap-6">
      {/* Back Button + Title */}
      <div className="flex items-center gap-4">
        <Link
          to="/operasional/exam"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Modul Ujian
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pilih modul untuk melihat dan mengelola jadwal ujian
          </p>
        </div>
      </div>

      {/* Program Info Banner */}
      {!isProgramLoading && program && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0 border border-blue-100 dark:border-blue-900/50">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-tight">
                Program: {program.name}
              </h2>
              {program.learning_category?.name && (
                <p className="text-[11px] text-slate-400 mt-0.5">{program.learning_category.name}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/40">
                <BookOpen className="h-3.5 w-3.5 text-blue-500" />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredModuls.length}</span>
              <span>Modul</span>
            </div>

            <div className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
                <Users className="h-3.5 w-3.5 text-emerald-500" />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {program.students_count ?? 0}
              </span>
              <span>Siswa Terdaftar</span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                program.status?.toLowerCase() === "active" || program.status?.toLowerCase() === "aktif"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800"
                  : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {program.status}
            </span>
          </div>
        </div>
      )}

      {/* Search */}
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Cari modul..."
      />

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 animate-pulse"
            />
          ))}
        </div>
      ) : filteredModuls.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <BookOpen className="h-8 w-8" />
          </div>
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
              {search ? "Modul tidak ditemukan" : "Belum ada modul di program ini"}
            </p>
            <p className="text-[12px] text-slate-400 mt-0.5">
              {search ? "Coba kata kunci lain" : "Tambahkan modul terlebih dahulu di menu Master Data › Modul"}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Modul Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModuls.map((modul, index) => (
              <ExamModulCard
                key={modul.id}
                modul={modul}
                index={index}
                canCreate={canCreate}
                onViewExams={() =>
                  navigate(`/operasional/exam/program/${programId}/modul/${modul.id}`)
                }
                onCreateExam={() =>
                  navigate(`/operasional/exam/program/${programId}/modul/${modul.id}/create`)
                }
              />
            ))}
          </div>

          <p className="text-[11.5px] text-slate-400 text-center">
            {filteredModuls.length} modul ditemukan
          </p>
        </>
      )}

    </div>
  );
}
