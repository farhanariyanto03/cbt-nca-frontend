import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import type { StudentSessionAnswer, StudentSessionOption } from "@/features/operasional/exam/types/exam.type";

interface DiscussionQuestionCardProps {
  item: StudentSessionAnswer;
  showResult: boolean;
}

function isOptionMatch(
  opt: StudentSessionOption,
  ans: string | null | undefined
): boolean {
  if (!ans || !opt) return false;
  const rawAns = String(ans).trim().toLowerCase();
  const rawKey = String(opt.key || "").trim().toLowerCase();
  const rawLabel = String(opt.label || "").trim().toLowerCase();

  if (rawKey && rawKey === rawAns) return true;
  if (rawLabel && rawLabel === rawAns) return true;
  if (rawAns === `option_${rawLabel}`) return true;
  if (rawKey === `option_${rawAns}`) return true;

  const optNum = rawKey.match(/^option_?([1-5])$/)?.[1] || (rawLabel.length === 1 ? String(rawLabel.charCodeAt(0) - 96) : null);
  const ansNum = rawAns.match(/^option_?([1-5])$/)?.[1] || (/^[1-5]$/.test(rawAns) ? rawAns : (rawAns.length === 1 ? String(rawAns.charCodeAt(0) - 96) : null));
  if (optNum && ansNum && optNum === ansNum) return true;

  return false;
}

export function DiscussionQuestionCard({ item, showResult }: DiscussionQuestionCardProps) {
  const isMC = item.question_type === "multiple_choice";
  const isComplex = item.question_type === "multiple_choice_complex";
  const isEssay = item.question_type === "essay";

  const isCorrect = item.is_correct === true;
  const isWrong = showResult && !isEssay && Boolean(item.selected_answer) && item.is_correct === false;
  const isUnanswered = !isEssay && !item.selected_answer;

  const typeLabel = isMC
    ? "Pilihan Ganda"
    : isComplex
    ? "PG Kompleks"
    : isEssay
    ? "Essay / Uraian"
    : "Soal Ujian";

  return (
    <div
      id={`question-${item.question_number}`}
      className="scroll-mt-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Top Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3.5 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 font-bold text-white text-xs shadow-xs">
            {item.question_number}
          </span>
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Nomor {item.question_number}
          </span>
          <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
            {typeLabel}
          </span>
          {item.is_doubtful && (
            <span className="rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10.5px] font-semibold text-amber-700 dark:text-amber-400">
              Ragu-ragu
            </span>
          )}
        </div>

        {/* Status Pill (if showResult is enabled) */}
        <div className="flex items-center gap-2">
          {showResult && (
            <>
              {isCorrect ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Benar
                </span>
              ) : isWrong ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                  <XCircle className="h-3.5 w-3.5" />
                  Salah
                </span>
              ) : isUnanswered ? (
                <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-500">
                  Tidak Dijawab
                </span>
              ) : null}
            </>
          )}
          <span className="text-[11.5px] text-slate-400 font-medium">
            Bobot: <strong className="text-slate-700 dark:text-slate-300">{item.weight}</strong>
          </span>
        </div>
      </div>

      {/* Question Text */}
      <div
        className="prose prose-sm dark:prose-invert max-w-none text-[13.5px] leading-relaxed text-slate-800 dark:text-slate-200 [&_img]:max-w-full [&_img]:rounded-xl"
        dangerouslySetInnerHTML={{ __html: item.question_text }}
      />

      {/* Options List for Multiple Choice */}
      {item.options && item.options.length > 0 && (
        <div className="space-y-2.5 mt-5">
          {item.options.map((opt) => {
            const isStudentPick = isOptionMatch(opt, item.selected_answer);
            const isAnswerKey = showResult && isOptionMatch(opt, item.correct_answer);

            let containerClass =
              "border-slate-200/80 bg-slate-50/40 text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300";
            let badgeClass =
              "bg-white border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300";

            if (isAnswerKey) {
              containerClass =
                "border-emerald-300 bg-emerald-50/70 text-emerald-950 dark:border-emerald-700/60 dark:bg-emerald-950/30 dark:text-emerald-200 font-medium";
              badgeClass =
                "bg-emerald-600 text-white border-transparent";
            } else if (isStudentPick && !isCorrect && showResult) {
              containerClass =
                "border-rose-300 bg-rose-50/70 text-rose-950 dark:border-rose-700/60 dark:bg-rose-950/30 dark:text-rose-200";
              badgeClass = "bg-rose-600 text-white border-transparent";
            } else if (isStudentPick && !showResult) {
              containerClass =
                "border-blue-300 bg-blue-50/70 text-blue-950 dark:border-blue-700/60 dark:bg-blue-950/30 dark:text-blue-200 font-medium";
              badgeClass = "bg-blue-600 text-white border-transparent";
            }

            return (
              <div
                key={opt.key}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs transition ${containerClass}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${badgeClass}`}
                >
                  {opt.label}
                </span>
                <div
                  className="flex-1 pt-0.5 leading-relaxed [&_p]:m-0"
                  dangerouslySetInnerHTML={{ __html: opt.text }}
                />
                <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  {isStudentPick && (
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        showResult && !isCorrect
                          ? "bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300"
                          : "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300"
                      }`}
                    >
                      Jawaban Anda
                    </span>
                  )}
                  {isAnswerKey && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      <CheckCircle2 className="h-3 w-3" />
                      Kunci Jawaban
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Essay Answer Section */}
      {isEssay && (
        <div className="mt-5 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Jawaban Anda:
            </span>
            <div
              className="mt-1.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed [&_p]:m-0"
              dangerouslySetInnerHTML={{
                __html: item.essay_answer || "<em class='text-slate-400'>Tidak ada jawaban tertulis.</em>",
              }}
            />
          </div>
          {showResult && item.correct_answer && (
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-800/50 dark:bg-emerald-950/20">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Kunci Jawaban / Rekomendasi:
              </span>
              <div
                className="mt-1.5 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed [&_p]:m-0"
                dangerouslySetInnerHTML={{ __html: item.correct_answer }}
              />
            </div>
          )}
        </div>
      )}

      {/* Discussion Box */}
      <div className="mt-6 rounded-2xl border border-amber-200/80 bg-linear-to-r from-amber-50/80 via-orange-50/40 to-yellow-50/50 p-4.5 dark:border-amber-900/60 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-yellow-950/20">
        <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300 text-xs mb-2">
          <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Pembahasan Soal</span>
        </div>
        {item.discussion ? (
          <div
            className="prose prose-xs dark:prose-invert max-w-none text-xs leading-relaxed text-amber-950/90 dark:text-amber-200/90 [&_p]:my-1.5 [&_img]:max-w-full [&_img]:rounded-lg"
            dangerouslySetInnerHTML={{ __html: item.discussion }}
          />
        ) : (
          <p className="text-xs italic text-amber-800/70 dark:text-amber-400/70">
            Belum ada pembahasan teks yang dicantumkan untuk butir soal ini.
          </p>
        )}
      </div>
    </div>
  );
}
