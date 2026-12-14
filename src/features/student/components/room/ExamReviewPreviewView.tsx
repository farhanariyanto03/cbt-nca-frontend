import {
  AlertTriangle,
  AlertCircle,
  Clock,
  Send,
  ArrowLeft,
  Edit3,
} from "lucide-react";
import type { ProcessedQuestion } from "../../types/room.types";

interface ExamReviewPreviewViewProps {
  examTitle: string;
  modulTitle?: string;
  questions: ProcessedQuestion[];
  userAnswers: Record<string, string>;
  doubtfulMap: Record<string, boolean>;
  secondsLeft: number;
  isUrgent: boolean;
  formatTimer: (seconds: number) => string;
  answeredCount: number;
  doubtfulCount: number;
  remainingCount: number;
  isSubmitting?: boolean;
  onJumpToQuestion: (index: number) => void;
  onBackToRoom: () => void;
  onSubmitExam: () => void;
}

export function ExamReviewPreviewView({
  examTitle,
  modulTitle,
  questions,
  userAnswers,
  doubtfulMap,
  secondsLeft,
  isUrgent,
  formatTimer,
  answeredCount,
  doubtfulCount,
  remainingCount,
  isSubmitting = false,
  onJumpToQuestion,
  onBackToRoom,
  onSubmitExam,
}: ExamReviewPreviewViewProps) {
  const hasDoubtful = doubtfulCount > 0;

  // Helper untuk membersihkan tag HTML untuk ringkasan singkat
  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  return (
    <div className="space-y-6 pb-14 animate-in fade-in-50 duration-200">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                {modulTitle || "Modul Pelajaran"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Pratinjau Lembar Jawaban
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight break-words">
              Pratinjau Hasil Pengerjaan: {examTitle}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Periksa kembali seluruh jawaban Anda di bawah ini sebelum mengirimkan ujian secara permanen.
            </p>
          </div>

          {/* Right Timer */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-2 dark:border-slate-800 dark:bg-slate-800/60 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-700/60 text-blue-600 dark:text-blue-400 shadow-xs">
                <Clock
                  className={`h-4.5 w-4.5 ${
                    isUrgent
                      ? "animate-pulse text-rose-500"
                      : "text-blue-600 dark:text-blue-400"
                  }`}
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Sisa Waktu
                </span>
                <span
                  className={`font-mono text-base font-black tracking-wider leading-none ${
                    isUrgent
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-800 dark:text-slate-100"
                  }`}
                >
                  {formatTimer(secondsLeft)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Soal
          </span>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
            {questions.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Sudah Terjawab
          </span>
          <p className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {answeredCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Ragu-ragu
          </span>
          <p className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
            {doubtfulCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-500">
            Belum Terjawab
          </span>
          <p className="mt-1 text-2xl font-black text-rose-500 tabular-nums">
            {remainingCount}
          </p>
        </div>
      </div>

      {/* Warning Notice if Ragu-ragu or Unanswered */}
      {hasDoubtful ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-300 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          <div className="space-y-1">
            <strong className="block font-bold text-rose-900 dark:text-rose-200">
              Ujian Belum Dapat Diselesaikan!
            </strong>
            <p className="text-xs leading-relaxed text-rose-700 dark:text-rose-300/90">
              Masih ada <strong>{doubtfulCount} butir soal</strong> yang bertanda <strong>ragu-ragu</strong>.
              Sesuai aturan ujian, Anda harus memeriksa kembali dan menghilangkan tanda ragu-ragu pada soal tersebut sebelum dapat mengumpulkan ujian.
            </p>
          </div>
        </div>
      ) : remainingCount > 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs sm:text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="space-y-0.5">
            <strong className="block font-bold text-amber-900 dark:text-amber-200">
              Perhatian Soal Kosong
            </strong>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Masih terdapat <strong>{remainingCount} butir soal</strong> yang belum Anda jawab. Anda tetap diperbolehkan mengumpulkan ujian jika waktu telah habis atau sudah yakin.
            </p>
          </div>
        </div>
      ) : null}

      {/* Questions Preview List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Daftar Butir Soal & Status Jawaban
          </h3>
          <span className="text-xs text-slate-400">
            {questions.length > 10
              ? `Menampilkan ${questions.length} soal (gulir untuk melihat semua)`
              : 'Klik "Lihat / Ubah" untuk menuju ke butir soal tersebut'}
          </span>
        </div>

        <div
          className={`divide-y divide-slate-100 dark:divide-slate-800 ${
            questions.length > 10 ? "max-h-[580px] overflow-y-auto pr-1" : ""
          }`}
        >
          {questions.map((q, idx) => {
            const answerVal = userAnswers[q.id];
            const isAnswered =
              answerVal !== undefined &&
              answerVal !== null &&
              (q.questionType === "essay"
                ? stripHtml(answerVal).trim() !== "" ||
                  answerVal.includes("<img") ||
                  answerVal.includes("<table")
                : answerVal.trim() !== "");
            const isDoubtful = Boolean(doubtfulMap[q.id]);

            // Dapatkan label jawaban jika pilihan ganda
            let selectedOptionLabel = "";
            let selectedOptionText = "";
            if (q.questionType === "multiple_choice" && isAnswered) {
              const opt = q.options.find((o) => o.key === answerVal);
              if (opt) {
                selectedOptionLabel = opt.label;
                selectedOptionText = stripHtml(opt.textHtml);
              }
            }

            const cleanQuestionSnippet = stripHtml(q.questionHtml).slice(0, 140);

            return (
              <div
                key={q.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                  isDoubtful
                    ? "bg-amber-50/40 dark:bg-amber-950/20"
                    : !isAnswered
                    ? "bg-rose-50/20 dark:bg-rose-950/10"
                    : ""
                }`}
              >
                {/* Left: Number + Snippet + Selected Answer */}
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold shrink-0 ${
                      isDoubtful
                        ? "bg-amber-500 text-white shadow-xs"
                        : isAnswered
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {q.number}
                  </div>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Soal No. {q.number}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        • {q.questionType === "multiple_choice" ? "Pilihan Ganda" : "Essay"}
                      </span>
                      {isDoubtful && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          Ragu-ragu
                        </span>
                      )}
                      {!isAnswered && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
                          Belum Dijawab
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {cleanQuestionSnippet}...
                    </p>

                    {/* Jawaban yang dipilih */}
                    <div className="pt-0.5 text-xs">
                      {isAnswered ? (
                        q.questionType === "multiple_choice" ? (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1.5">
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold text-[11px]">
                              {selectedOptionLabel}
                            </span>
                            <span className="line-clamp-1">{selectedOptionText}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium line-clamp-1">
                            Jawaban: {stripHtml(answerVal)}
                          </span>
                        )
                      ) : (
                        <span className="text-rose-500 text-[11px] font-medium italic">
                          (Kosong / Belum ada jawaban)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Quick Edit / Jump Action */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onJumpToQuestion(idx)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-blue-400 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Lihat / Ubah</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="sticky bottom-3 sm:bottom-4 z-20 rounded-2xl border border-slate-200/90 bg-white/95 p-3 sm:p-4 shadow-xl backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/95 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onBackToRoom}
          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Lembar Soal</span>
        </button>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onSubmitExam}
            disabled={hasDoubtful || isSubmitting}
            title={
              hasDoubtful
                ? "Tidak dapat mengumpulkan karena masih ada soal ragu-ragu"
                : undefined
            }
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-emerald-600 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>
              {isSubmitting ? "Mengirimkan Jawaban..." : "Konfirmasi & Kumpulkan Ujian"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
