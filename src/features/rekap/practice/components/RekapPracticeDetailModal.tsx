import {
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  BookOpen,
  User,
  Loader2,
  HelpCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PRACTICE_DIFFICULTY_META } from "@/features/student/types/practice.types";
import { ButtonRefresh } from "@/components/ui/button-refresh";
import { useRekapPracticeDetail } from "../hooks/useRekapPractice";
import { formatDateTime as formatDate } from "@/lib/format-date";

interface RekapPracticeDetailModalProps {
  practiceId: string | null;
  onClose: () => void;
}

export function RekapPracticeDetailModal({
  practiceId,
  onClose,
}: RekapPracticeDetailModalProps) {
  const { data: response, isLoading, refetch, isFetching } = useRekapPracticeDetail(practiceId);
  const detail = response?.data;
  const practice = detail?.practice;
  const answers = detail?.answers ?? [];

  const diffMeta = detail
    ? PRACTICE_DIFFICULTY_META[detail.difficulty] || PRACTICE_DIFFICULTY_META.easy
    : PRACTICE_DIFFICULTY_META.easy;

  return (
    <Dialog open={Boolean(practiceId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-4 sm:p-6 rounded-3xl">
        <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  Detail Jawaban Latihan Soal
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                    <User className="h-3.5 w-3.5" />
                    {practice?.student?.name || "Siswa"}
                  </span>
                  <span>•</span>
                  <span>{practice?.modul_name || practice?.question_bank_name || "-"}</span>
                </DialogDescription>
              </div>
            </div>

            {practiceId && (
              <div className="self-start sm:self-center shrink-0">
                <ButtonRefresh
                  onRefresh={() => refetch()}
                  isRefreshing={isFetching}
                  storageKey={`rekap_practice_detail_refresh_${practiceId}`}
                  successMessage="Detail latihan soal berhasil diperbarui."
                  className="h-8 px-2.5 sm:px-3"
                />
              </div>
            )}
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="flex h-56 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
          </div>
        ) : !detail ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Data detail latihan soal tidak ditemukan.
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            {/* Summary Banner */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-bold ${diffMeta.badgeClass}`}
                  >
                    {diffMeta.label}
                  </span>
                  {practice?.program_name && (
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {practice.program_name}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Mulai: {formatDate(detail.started_at)}
                  </span>
                  {detail.finished_at && (
                    <span>Selesai: {formatDate(detail.finished_at)}</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold pt-0.5">
                  <span className="text-slate-700 dark:text-slate-200">
                    {detail.answered_count} / {detail.total_questions} Terjawab
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {detail.correct_count} Benar
                  </span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {detail.wrong_count} Salah
                  </span>
                </div>
              </div>

              <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                    {detail.score}
                  </span>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    ({(detail.points ?? 0).toLocaleString("id-ID")} Poin)
                  </span>
                </div>
                {detail.status === "completed" ? (
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= detail.stars
                              ? "fill-amber-400 text-amber-500"
                              : "text-slate-300 dark:text-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        detail.is_passed
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {detail.is_passed ? "Lulus" : "Belum Lulus"}
                    </span>
                  </div>
                ) : (
                  <span className="rounded-md bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-400">
                    Sedang Berjalan
                  </span>
                )}
              </div>
            </div>

            {/* Answers List */}
            <div className="space-y-3">
              {answers.map((ans, idx) => {
                const isAnswered = ans.is_answered;
                const isCorrect = ans.is_correct === true;

                return (
                  <div
                    key={ans.id || idx}
                    className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                      !isAnswered
                        ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                        : isCorrect
                        ? "border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-950/10"
                        : "border-rose-200 dark:border-rose-900/50 bg-rose-50/30 dark:bg-rose-950/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        Soal No. {ans.question_number ?? idx + 1}
                      </span>

                      {!isAnswered ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
                          <HelpCircle className="h-3 w-3" />
                          Belum Dijawab
                        </span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Benar
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 dark:bg-rose-950/70 px-2 py-0.5 text-[10.5px] font-bold text-rose-700 dark:text-rose-400">
                          <XCircle className="h-3 w-3" />
                          Salah
                        </span>
                      )}
                    </div>

                    <div
                      className="prose prose-xs dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: ans.question_text || "-",
                      }}
                    />

                    {isAnswered && (
                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
                        <span>
                          Jawaban Siswa:{" "}
                          <strong className="text-slate-900 dark:text-slate-100">
                            {ans.selected_answer || "-"}
                          </strong>
                        </span>
                        {ans.correct_answer && (
                          <span>
                            Kunci:{" "}
                            <strong className="text-emerald-600 dark:text-emerald-400">
                              {ans.correct_answer}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}

                    {ans.discussion && (
                      <div className="rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 p-2.5 text-[11px] text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-blue-700 dark:text-blue-400 block mb-0.5">
                          Pembahasan:
                        </span>
                        <div
                          dangerouslySetInnerHTML={{ __html: ans.discussion }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
