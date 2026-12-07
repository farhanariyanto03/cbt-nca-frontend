import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  ArrowRight,
  Lightbulb,
  Receipt,
  CreditCard,
} from "lucide-react";
import type { StudentExam } from "../../types/student.types";
import type { Invoice } from "@/features/administration/invoice/types/invoice.types";
import { useInvoices } from "@/features/administration/invoice/hooks/useInvoices";
import usePageTitle from "@/hooks/usePageTitle";

const DAYS_OF_WEEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const formatRupiah = (val: number = 0) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val);
};

const formatDateIndo = (dateStr?: string | null): string => {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
};

interface StudentDashboardSidebarProps {
  exams?: StudentExam[];
  invoices?: Invoice[];
}

export function StudentDashboardSidebar({
  exams = [],
  invoices: initialInvoices,
}: StudentDashboardSidebarProps) {
  usePageTitle("Dashboard");
  const navigate = useNavigate();

  // If invoices prop is not provided, fetch them as fallback
  const { data: fallbackInvoicesResponse } = useInvoices(
    initialInvoices ? undefined : { all: true }
  );

  const invoices = useMemo(() => {
    if (initialInvoices) return initialInvoices;
    if (fallbackInvoicesResponse?.data && Array.isArray(fallbackInvoicesResponse.data)) {
      return fallbackInvoicesResponse.data as Invoice[];
    }
    return [];
  }, [initialInvoices, fallbackInvoicesResponse]);

  // Current view date
  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

  // Navigation for month
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  // Calendar calculations
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // 1. Map exams to dates in the current month based on start_time (startDate)
  const examDatesMap = useMemo(() => {
    const map = new Map<number, StudentExam[]>();
    exams.forEach((exam) => {
      const dateSource = exam.startDate || exam.endDate;
      if (!dateSource) return;
      const start = new Date(dateSource);
      if (start.getFullYear() === currentYear && start.getMonth() === currentMonth) {
        const day = start.getDate();
        const existing = map.get(day) || [];
        existing.push(exam);
        map.set(day, existing);
      }
    });
    return map;
  }, [exams, currentYear, currentMonth]);

  // 2. Map invoices to dates in the current month based on due_date
  const invoiceDatesMap = useMemo(() => {
    const map = new Map<number, Invoice[]>();
    invoices.forEach((inv) => {
      if (!inv.due_date) return;
      const due = new Date(inv.due_date);
      if (due.getFullYear() === currentYear && due.getMonth() === currentMonth) {
        const day = due.getDate();
        const existing = map.get(day) || [];
        existing.push(inv);
        map.set(day, existing);
      }
    });
    return map;
  }, [invoices, currentYear, currentMonth]);

  // Filter unpaid and overdue invoices
  const unpaidInvoices = useMemo(() => {
    return invoices.filter(
      (inv) => inv.status === "unpaid" || inv.status === "overdue"
    );
  }, [invoices]);

  const totalUnpaidAmount = useMemo(() => {
    return unpaidInvoices.reduce(
      (sum, inv) => sum + (Number(inv.total_amount) || 0),
      0
    );
  }, [unpaidInvoices]);

  // Upcoming / active exams list (all pending tasks)
  const upcomingExams = exams
    .filter((e) => e.status === "ongoing" || e.status === "available")
    .sort(
      (a, b) =>
        new Date(a.startDate || a.endDate).getTime() -
        new Date(b.startDate || b.endDate).getTime()
    );

  // Items for selected day
  const selectedDayExams = selectedDay ? examDatesMap.get(selectedDay) || [] : [];
  const selectedDayInvoices = selectedDay ? invoiceDatesMap.get(selectedDay) || [] : [];

  const handleNavigateExam = (exam: StudentExam) => {
    navigate(`/student/modul/${exam.modulId}/exam/${exam.id}`);
  };

  return (
    <div className="space-y-5">
      {/*  Informasi Tagihan Belum Dibayar Widget (JIKA ADA TAGIHAN BELUM DIBAYAR)  */}
      {unpaidInvoices.length > 0 && (
        <div className="overflow-hidden rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/90 via-white to-amber-50/50 p-5 shadow-xs dark:border-rose-900/40 dark:from-rose-950/20 dark:via-slate-900 dark:to-amber-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-xs">
                <Receipt className="h-4.5 w-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Tagihan Menunggu Pembayaran
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {unpaidInvoices.length} tagihan belum diselesaikan
                </p>
              </div>
            </div>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-black text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 shrink-0">
              {formatRupiah(totalUnpaidAmount)}
            </span>
          </div>

          <div className="mt-3.5 space-y-2">
            {unpaidInvoices.slice(0, 2).map((inv) => (
              <div
                key={inv.id}
                onClick={() => navigate(`/student/invoices/detail/${inv.id}`)}
                className="group flex items-center justify-between rounded-xl border border-rose-100 bg-white/90 p-2.5 text-xs transition hover:border-rose-300 hover:shadow-2xs dark:border-rose-950/80 dark:bg-slate-800/80 dark:hover:border-rose-800 cursor-pointer"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate text-[11.5px] group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                    {inv.title}
                  </p>
                  <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-0.5">
                    Jatuh Tempo: {formatDateIndo(inv.due_date)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {formatRupiah(inv.total_amount)}
                  </span>
                  <ArrowRight className="h-3 w-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}

            {unpaidInvoices.length > 2 && (
              <p className="text-center text-[10.5px] font-medium text-slate-400">
                +{unpaidInvoices.length - 2} tagihan lainnya
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/student/invoices")}
            className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 active:scale-95 cursor-pointer"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Lihat & Bayar Tagihan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/*  1. Mini Academic Calendar Widget (Jadwal Ujian & Tagihan)  */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {/* Calendar Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h3>
              <p className="text-[11px] text-slate-400">Jadwal Ujian & Tagihan</p>
            </div>
          </div>

          {/* Month Switchers */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Bulan Sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Bulan Berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {DAYS_OF_WEEK.map((day, i) => (
            <span
              key={day}
              className={`text-[11px] font-bold py-1 ${
                i === 0 ? "text-rose-500" : "text-slate-400 dark:text-slate-500"
              }`}
            >
              {day}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="mt-1 grid grid-cols-7 gap-1 text-center">
          {/* Empty cells for leading offset */}
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="h-8" />
          ))}

          {/* Day Numbers */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isToday =
              now.getFullYear() === currentYear &&
              now.getMonth() === currentMonth &&
              now.getDate() === dayNum;
            const isSelected = selectedDay === dayNum;

            const examsOnDay = examDatesMap.get(dayNum) || [];
            const invoicesOnDay = invoiceDatesMap.get(dayNum) || [];

            const hasExams = examsOnDay.length > 0;
            const hasInvoices = invoicesOnDay.length > 0;

            // Determine status for exams
            const hasOngoing = examsOnDay.some((e) => e.status === "ongoing");
            const hasAvailable = examsOnDay.some((e) => e.status === "available");

            // Determine status for invoices
            const hasUnpaidInvoice = invoicesOnDay.some(
              (inv) => inv.status === "unpaid" || inv.status === "overdue"
            );
            const hasPendingInvoice = invoicesOnDay.some((inv) => inv.status === "pending");

            return (
              <button
                key={`day-${dayNum}`}
                onClick={() => setSelectedDay(dayNum)}
                className={`relative flex h-8 w-full flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-blue-600 text-white shadow-xs"
                    : isToday
                    ? "bg-blue-50 text-blue-600 font-bold dark:bg-blue-500/20 dark:text-blue-400"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <span>{dayNum}</span>

                {/* Event Indicators (Exams & Invoices) */}
                {(hasExams || hasInvoices) && (
                  <div className="absolute bottom-1 flex items-center justify-center gap-0.5 pointer-events-none">
                    {/* Exam Dot */}
                    {hasExams && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? "bg-white"
                            : hasOngoing
                            ? "bg-amber-500"
                            : hasAvailable
                            ? "bg-blue-500"
                            : "bg-emerald-500"
                        }`}
                        title="Ada Jadwal Ujian"
                      />
                    )}

                    {/* Invoice Dot */}
                    {hasInvoices && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? "bg-white"
                            : hasUnpaidInvoice
                            ? "bg-rose-500 ring-1 ring-rose-300 dark:ring-rose-800"
                            : hasPendingInvoice
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                        title={
                          hasUnpaidInvoice
                            ? "Jatuh Tempo Tagihan Belum Dibayar"
                            : "Jatuh Tempo Tagihan"
                        }
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Calendar Mini Legend */}
        <div className="mt-3 flex items-center justify-center gap-4 border-t border-slate-100 pt-2.5 text-[10.5px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            <span>Ujian</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>Jatuh Tempo Tagihan</span>
          </div>
        </div>

        {/* Selected Date Context Preview */}
        {selectedDay && (selectedDayExams.length > 0 || selectedDayInvoices.length > 0) ? (
          <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
              <span>Agenda {selectedDay} {MONTH_NAMES[currentMonth]}:</span>
              <div className="flex items-center gap-2">
                {selectedDayExams.length > 0 && (
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {selectedDayExams.length} Ujian
                  </span>
                )}
                {selectedDayInvoices.length > 0 && (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                    {selectedDayInvoices.length} Tagihan
                  </span>
                )}
              </div>
            </div>

            {/* Invoices on Selected Day */}
            {selectedDayInvoices.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Receipt className="h-3 w-3 text-rose-500" />
                  Jatuh Tempo Tagihan
                </p>
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {selectedDayInvoices.map((inv) => {
                    const isUnpaid = inv.status === "unpaid" || inv.status === "overdue";
                    const isPending = inv.status === "pending";

                    return (
                      <div
                        key={inv.id}
                        onClick={() => navigate(`/student/invoices/detail/${inv.id}`)}
                        className={`group flex items-center justify-between rounded-xl p-2.5 text-xs transition-colors cursor-pointer border ${
                          isUnpaid
                            ? "bg-rose-50/70 border-rose-200/80 hover:bg-rose-100/70 dark:bg-rose-950/20 dark:border-rose-900/40"
                            : isPending
                            ? "bg-amber-50/70 border-amber-200/80 hover:bg-amber-100/70 dark:bg-amber-950/20 dark:border-amber-900/40"
                            : "bg-emerald-50/60 border-emerald-200/80 hover:bg-emerald-100/60 dark:bg-emerald-950/20 dark:border-emerald-900/40"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-slate-800 dark:text-slate-100 truncate text-[11.5px]">
                              {inv.title}
                            </p>
                          </div>
                          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {inv.invoice_number} •{" "}
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              {formatRupiah(inv.total_amount)}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {isUnpaid && (
                            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                              Bayar
                            </span>
                          )}
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Exams on Selected Day */}
            {selectedDayExams.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-blue-500" />
                  Jadwal Ujian
                </p>
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {selectedDayExams.map((exam) => {
                    const startTimeStr = exam.startDate
                      ? new Date(exam.startDate).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : null;

                    return (
                      <div
                        key={exam.id}
                        onClick={() => handleNavigateExam(exam)}
                        className="group flex items-center justify-between rounded-xl bg-slate-50 p-2 text-xs transition-colors hover:bg-blue-50 dark:bg-slate-800/60 dark:hover:bg-blue-900/20 cursor-pointer"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-slate-800 dark:text-slate-200 truncate text-[11.5px]">
                            {exam.title}
                          </p>
                          <p className="text-[10.5px] text-slate-400 truncate">
                            {exam.subject} • {startTimeStr ? `Mulai ${startTimeStr} • ` : ""}
                            {exam.durationMinutes} Menit
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : selectedDay ? (
          <div className="mt-3 border-t border-slate-100 pt-2.5 text-center text-[11px] text-slate-400 dark:border-slate-800">
            Tidak ada jadwal ujian atau tagihan pada {selectedDay} {MONTH_NAMES[currentMonth]}
          </div>
        ) : null}
      </div>

      {/*  2. Upcoming Deadlines Widget (Ujian Segera Selesai)  */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Ujian Segera Selesai
              </h3>
              <p className="text-[11px] text-slate-400">Prioritas pengerjaan siswa</p>
            </div>
          </div>
          {upcomingExams.length > 0 && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              {upcomingExams.length} Tugas
            </span>
          )}
        </div>

        {upcomingExams.length > 0 ? (
          <div className="space-y-2.5 max-h-[310px] overflow-y-auto pr-1">
            {upcomingExams.map((exam) => {
              const isOngoing = exam.status === "ongoing";
              const deadline = new Date(exam.endDate).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={exam.id}
                  onClick={() => handleNavigateExam(exam)}
                  className={`group relative rounded-2xl border p-3.5 transition-all cursor-pointer ${
                    isOngoing
                      ? "border-amber-200/80 bg-amber-50/40 hover:border-amber-400 dark:border-amber-500/20 dark:bg-amber-500/5"
                      : "border-slate-200/70 bg-slate-50/50 hover:border-blue-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                      {exam.subject}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isOngoing
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                          : "bg-slate-200/70 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {isOngoing ? "Aktif" : "Tersedia"}
                    </span>
                  </div>

                  <h4 className="mt-1.5 text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                    {exam.title}
                  </h4>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      Batas Pengerjaan: {deadline}
                    </span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                      {isOngoing ? "Lanjutkan →" : "Mulai →"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-400">
            Semua tugas dan ujian telah diselesaikan!
          </div>
        )}
      </div>

      {/*  3. Quick Tips Info Card  */}
      <div className="rounded-3xl border border-blue-100 bg-linear-to-br from-blue-50/70 to-indigo-50/50 p-4.5 dark:border-blue-900/30 dark:from-blue-950/20 dark:to-indigo-950/20">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-blue-900 dark:text-blue-200">
              Tips Pengerjaan CBT
            </h4>
            <p className="mt-1 text-[11.5px] leading-relaxed text-blue-800/80 dark:text-blue-300/80">
              Pastikan koneksi internet stabil dan siapkan token ujian yang diberikan pengawas sebelum menekan tombol mulai.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboardSidebar;
