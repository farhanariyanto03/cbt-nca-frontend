import { useState } from "react";
import {
  History,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowRight,
  BookOpen,
  Layers,
  Star,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { usePracticeHistory } from "../../hooks/usePractice";
import {
  PRACTICE_DIFFICULTY_META,
  type PracticeHistoryItem,
} from "../../types/practice.types";

interface PracticeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSession: (practiceId: string) => void;
}

export function PracticeHistoryModal({
  isOpen,
  onClose,
  onSelectSession,
}: PracticeHistoryModalProps) {
  const [page, setPage] = useState(1);
  const { data: historyData, isLoading } = usePracticeHistory({ page });

  const items: PracticeHistoryItem[] = historyData?.data ?? [];
  const currentPage = historyData?.meta?.current_page ?? historyData?.current_page ?? page;
  const lastPage = historyData?.meta?.last_page ?? historyData?.last_page ?? 1;
  const totalItems = historyData?.meta?.total ?? historyData?.total ?? items.length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-2xl sm:max-w-3xl max-h-[88vh] flex flex-col p-6 rounded-3xl"
        showCloseButton={true}
      >
        {/* Header */}
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
              <History className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Riwayat Latihan Soal
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Daftar semua latihan yang pernah Anda kerjakan beserta hasil perolehan nilai
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Content List */}
        <div
          className={`py-3 space-y-3 ${
            items.length > 3
              ? "max-h-[60vh] sm:max-h-[390px] overflow-y-auto pr-2"
              : "pr-1"
          }`}
        >
          {isLoading ? (
            <div className="flex h-56 items-center justify-center">
              <div className="flex flex-col items-center gap-2.5">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
                <span className="text-xs font-medium text-slate-400">
                  Memuat riwayat latihan...
                </span>
              </div>
            </div>
          ) : items.length > 0 ? (
            items.map((item: PracticeHistoryItem) => {
              const isCompleted = item.status === "completed";
              const score = item.score ?? 0;
              const points = item.points ?? 0;

              const scoreColor =
                score >= 80
                  ? "text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400"
                  : score >= 50
                  ? "text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400"
                  : "text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-400";

              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700/60"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    {/* Modul and Program Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                        <Layers className="h-3 w-3" />
                        <span className="truncate max-w-[200px]">
                          {item.modul_name || "Mata Pelajaran"}
                        </span>
                      </span>

                      {item.difficulty && PRACTICE_DIFFICULTY_META[item.difficulty] && (
                        <span
                          className={`rounded-lg border px-2 py-0.5 text-[10.5px] font-bold ${PRACTICE_DIFFICULTY_META[item.difficulty].badgeClass}`}
                        >
                          {PRACTICE_DIFFICULTY_META[item.difficulty].label}
                        </span>
                      )}

                      {item.program_name && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 truncate max-w-[180px]">
                          {item.program_name}
                        </span>
                      )}

                      <span className="text-[11px] text-slate-400 flex items-center gap-1 ml-auto sm:ml-0">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.created_at || item.started_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Question Bank Title if specified */}
                    {item.question_bank_name && (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                        Bank Soal: {item.question_bank_name}
                      </p>
                    )}

                    {/* Question Metrics */}
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {item.total_questions} Soal
                      </span>
                      <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {item.correct_count} Benar
                      </span>
                      <span className="flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                        <XCircle className="h-3.5 w-3.5" />
                        {item.wrong_count} Salah
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ({item.answered_count} terjawab)
                      </span>
                      {isCompleted && (item.stars ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3 w-3 ${
                                s <= (item.stars ?? 0)
                                  ? "fill-amber-400 text-amber-500"
                                  : "text-slate-200 dark:text-slate-700"
                              }`}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Score & Action Button */}
                  <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800 justify-between sm:justify-end">
                    <div
                      className={`flex flex-col items-center justify-center rounded-2xl border px-3.5 py-1.5 min-w-[72px] ${scoreColor}`}
                    >
                      <span className="text-base font-black leading-tight">
                        {score}
                      </span>
                      <span className="text-[10.5px] font-bold text-blue-600 dark:text-blue-400">
                        {points.toLocaleString("id-ID")} Poin
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        {isCompleted ? "Selesai" : "Berjalan"}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onSelectSession(item.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition-all dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-600 cursor-pointer active:scale-95"
                    >
                      <span>{isCompleted ? "Tinjau" : "Lanjutkan"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-100 text-slate-400 mb-3 dark:bg-slate-800">
                <BookOpen className="h-7 w-7" />
              </div>
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Belum Ada Riwayat Latihan
              </h4>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Anda belum pernah menyelesaikan sesi latihan soal. Mulai latihan sekarang untuk melihat riwayat di sini.
              </p>
            </div>
          )}
        </div>

        {/* Footer with Pagination */}
        {lastPage > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
            <button
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Sebelumnya
            </button>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Halaman {currentPage} dari {lastPage} ({totalItems} sesi)
            </span>
            <button
              disabled={currentPage >= lastPage}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Selanjutnya
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
