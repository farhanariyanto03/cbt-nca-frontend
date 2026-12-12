import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useDebounce } from "@/hooks/useDebounce";
import { useHasPermission } from "@/hooks/useHasPermission";
import { useAuthStore } from "@/store/auth.store";
import { useInvoices } from "@/features/administration/invoice/hooks/useInvoices";
import type { Invoice } from "@/features/administration/invoice/types/invoice.types";
import { SearchInput } from "@/components/ui/search-input";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { StudentAnswersModal } from "@/features/rekap/exam/components/modal/StudentAnswersModal";
import { useParentExamRecap } from "../hooks/useParent";
import { getParentExamColumns } from "../components/table/parent-exam-columns";
import type { ParentExamRecapItem } from "../types/parent.types";
import { formatRupiah } from "@/lib/format-price";
import { formatDate } from "@/lib/format-date";

export function ParentDashboardPage() {
  usePageTitle("Rekap Ujian Anak");
  const { user } = useAuthStore();
  const { hasPermission } = useHasPermission();
  const canViewInvoices = hasPermission("invoices.menu");
  const children = user?.profile?.students ?? [];

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [selectedExamItem, setSelectedExamItem] =
    useState<ParentExamRecapItem | null>(null);

  const { data: examResponse, isLoading } = useParentExamRecap({
    page: pageIndex + 1,
    per_page: pageSize,
    search: debouncedSearch || undefined,
    student_id: selectedStudentId || undefined,
  });

  const { data: invoicesResponse } = useInvoices(
    { per_page: 20, profile_id: selectedStudentId || undefined },
    { enabled: canViewInvoices }
  );

  const unpaidInvoices = useMemo(() => {
    const list: Invoice[] = invoicesResponse?.data ?? [];
    return list.filter(
      (inv) =>
        inv.status === "unpaid" ||
        inv.status === "partial" ||
        inv.status === "overdue"
    );
  }, [invoicesResponse]);

  const totalUnpaidAmount = useMemo(
    () =>
      unpaidInvoices.reduce(
        (sum, inv) => sum + Number(inv.remaining_amount ?? inv.total_amount ?? 0),
        0
      ),
    [unpaidInvoices]
  );

  const hasOverdue = useMemo(
    () => unpaidInvoices.some((inv) => inv.status === "overdue"),
    [unpaidInvoices]
  );

  const items: ParentExamRecapItem[] = examResponse?.data ?? [];
  const stats = examResponse?.stats;
  const meta = examResponse?.meta;

  const columns = useMemo(
    () =>
      getParentExamColumns({
        pageIndex,
        pageSize,
        onSelectExamStudent: setSelectedExamItem,
      }),
    [pageIndex, pageSize]
  );

  const parentName = user?.profile?.name || user?.name || "Orang Tua";

  return (
    <div className="w-full space-y-4 sm:space-y-6 pb-20 md:pb-6">
      {/* Hero Banner - Matching StudentDashboardPage aesthetic */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-6 md:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                <Users className="h-3.5 w-3.5" />
                Portal Orang Tua / Wali
              </span>
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100 leading-snug">
              Halo, {parentName} — Rekap Ujian Anak
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Pantau perkembangan nilai ujian, status pengerjaan, dan rincian jawaban putra-putri Anda secara real-time.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Siswa Terhubung
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {children.length} Siswa
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                Ujian Selesai
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {stats?.completed_sessions ?? 0} Sesi
              </span>
            </div>
          </div>
        </div>

        {/* Child Filter Pills */}
        {children.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mr-1">
              Filter Anak:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedStudentId("");
                setPageIndex(0);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedStudentId === ""
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              Semua Anak
            </button>
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(child.id);
                  setPageIndex(0);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedStudentId === child.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {child.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Unpaid SPP Invoice Reminder Banner */}
      {canViewInvoices && unpaidInvoices.length > 0 && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 shadow-2xs transition-all ${
            hasOverdue
              ? "border-rose-200 bg-rose-50/80 dark:border-rose-900/60 dark:bg-rose-950/30"
              : "border-amber-200 bg-amber-50/80 dark:border-amber-900/60 dark:bg-amber-950/30"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
            <div className="space-y-3 min-w-0 flex-1">
              {/* Top Row: Icon + Title + Summary */}
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl ${
                    hasOverdue
                      ? "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400"
                      : "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400"
                  }`}
                >
                  {hasOverdue ? (
                    <AlertCircle className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  ) : (
                    <Receipt className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  )}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Pengingat Tagihan SPP
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        hasOverdue
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300"
                      }`}
                    >
                      {unpaidInvoices.length} Tagihan Belum Lunas
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Total tagihan sebesar{" "}
                    <strong className="font-bold text-slate-900 dark:text-white">
                      {formatRupiah(totalUnpaidAmount)}
                    </strong>{" "}
                    perlu segera diselesaikan.
                  </p>
                </div>
              </div>

              {/* Invoice Items: Full-width cards on mobile, compact chips on desktop */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
                {unpaidInvoices.slice(0, 3).map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between sm:justify-start gap-1 sm:gap-1.5 rounded-xl sm:rounded-lg border border-slate-200/80 bg-white/90 px-3 py-2 sm:px-2.5 sm:py-1 text-xs sm:text-[11px] font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {inv.profile?.name || inv.invoice_number}
                        {inv.billing_period && (
                          <span className="font-normal text-slate-400 ml-1">
                            • {inv.billing_period}
                          </span>
                        )}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white shrink-0">
                        {formatRupiah(Number(inv.total_amount || 0))}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] ${
                        inv.status === "overdue"
                          ? "font-semibold text-rose-600 dark:text-rose-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <span className="hidden sm:inline">• </span>
                      Jatuh tempo: {formatDate(inv.due_date)}
                    </span>
                  </div>
                ))}
                {unpaidInvoices.length > 3 && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 self-center pl-1">
                    +{unpaidInvoices.length - 3} tagihan lainnya
                  </span>
                )}
              </div>
            </div>

            <Link
              to="/parent/invoices"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors shrink-0"
            >
              <span>Lihat &amp; Bayar Tagihan</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Sesi Ujian
            </span>
            <ClipboardCheck className="h-4 w-4 text-blue-500 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
            {stats?.total_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
              Selesai
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats?.completed_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sedang Berjalan
            </span>
            <Clock className="h-4 w-4 text-amber-500 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
            {stats?.ongoing_sessions ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
              Rata-rata Nilai
            </span>
            <TrendingUp className="h-4 w-4 text-indigo-500 shrink-0" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {stats?.average_score ?? 0}
          </p>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPageIndex(0);
            }}
            placeholder="Cari nama ujian atau siswa..."
            className="py-2 text-xs"
            autoFocus={false}
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rowCount={pageSize} />
      ) : (
        <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0 overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            <DataTable
              columns={columns}
              data={items}
              serverSide={true}
              pageIndex={pageIndex}
              pageSize={pageSize}
              meta={meta}
              onPageChange={setPageIndex}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPageIndex(0);
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Modal Detail Jawaban Ujian */}
      <StudentAnswersModal
        isOpen={Boolean(selectedExamItem)}
        onClose={() => setSelectedExamItem(null)}
        examStudentId={selectedExamItem?.id ?? null}
        studentName={
          selectedExamItem?.student?.name ||
          selectedExamItem?.profile?.name ||
          "Siswa"
        }
        examId={selectedExamItem?.exam_id}
      />
    </div>
  );
}

export default ParentDashboardPage;
