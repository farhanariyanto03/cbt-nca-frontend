import { useState, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  Send,
  RotateCcw,
  ListChecks,
  FileText,
} from "lucide-react";
import type {
  StudentPracticeAnswerItem,
  StudentPracticeAnswerOption,
} from "../../types/practice.types";

interface PracticeQuestionItemProps {
  item: StudentPracticeAnswerItem;
  totalQuestions?: number;
  onCheckAnswer: (selectedAnswer: any) => Promise<void>;
  isChecking?: boolean;
}

function isOptionSelected(
  opt: StudentPracticeAnswerOption,
  currentVal: string | null | undefined
): boolean {
  if (!currentVal || !opt) return false;
  const rawAns = String(currentVal).trim().toLowerCase();
  const rawKey = String(opt.key || "").trim().toLowerCase();
  const rawLabel = String(opt.label || "").trim().toLowerCase();

  if (rawKey && rawKey === rawAns) return true;
  if (rawLabel && rawLabel === rawAns) return true;
  if (rawAns === `option_${rawLabel}`) return true;
  if (rawKey === `option_${rawAns}`) return true;

  const optNum =
    rawKey.match(/^option_?([1-5])$/)?.[1] ||
    (rawLabel.length === 1 ? String(rawLabel.charCodeAt(0) - 96) : null);
  const ansNum =
    rawAns.match(/^option_?([1-5])$/)?.[1] ||
    (/^[1-5]$/.test(rawAns)
      ? rawAns
      : rawAns.length === 1
      ? String(rawAns.charCodeAt(0) - 96)
      : null);
  if (optNum && ansNum && optNum === ansNum) return true;

  return false;
}

export function PracticeQuestionItem({
  item,
  onCheckAnswer,
  isChecking = false,
}: PracticeQuestionItemProps) {
  // Local state for draft answer before sending
  const [draftAnswer, setDraftAnswer] = useState(item.selected_answer ?? "");
  const [retryMode, setRetryMode] = useState(false);
  const [prevId, setPrevId] = useState(item.id);
  const [prevSelectedAnswer, setPrevSelectedAnswer] = useState(item.selected_answer);

  // Sync draft answer during render if the question or selected_answer prop changes
  // Avoids synchronous setState in useEffect and satisfies React Compiler
  if (item.id !== prevId || item.selected_answer !== prevSelectedAnswer) {
    setPrevId(item.id);
    setPrevSelectedAnswer(item.selected_answer);
    setDraftAnswer(item.selected_answer ?? "");
    setRetryMode(false);
  }

  const isMC = item.question_type === "multiple_choice";
  const isComplex = item.question_type === "multiple_choice_complex";
  const isMatrix = item.question_type === "matrix";
  const isEssay = item.question_type === "essay";

  const isAnswered = item.is_answered && !retryMode;
  const isCorrect = item.is_correct === true;

  // Parse complex multi-choice keys
  const complexSelectedKeys: string[] = useMemo(() => {
    if (!isComplex || !draftAnswer) return [];
    try {
      const parsed = JSON.parse(draftAnswer);
      return Array.isArray(parsed) ? parsed : [draftAnswer];
    } catch {
      return String(draftAnswer)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }, [isComplex, draftAnswer]);

  const handleToggleComplexOption = (optKey: string) => {
    if (isAnswered) return;
    let next: string[];
    if (complexSelectedKeys.includes(optKey)) {
      next = complexSelectedKeys.filter((k) => k !== optKey);
    } else {
      next = [...complexSelectedKeys, optKey];
    }
    setDraftAnswer(JSON.stringify(next));
  };

  // Single selection index for matrix statements (Benar - Salah)
  const selectedMatrixIdx = useMemo(() => {
    if (!isMatrix || !draftAnswer) return null;
    try {
      const parsed = typeof draftAnswer === "object" ? draftAnswer : JSON.parse(draftAnswer);
      if (typeof parsed === "object" && parsed !== null) {
        if (parsed.selected_id !== undefined && parsed.selected_id !== null) {
          const selId = String(parsed.selected_id);
          const numIdx = Number(selId);
          if (!isNaN(numIdx) && numIdx >= 0 && numIdx < (item.matrix_data || []).length) {
            return numIdx;
          }
          const found = (item.matrix_data || []).findIndex(
            (r) => String(r.id) === selId
          );
          if (found !== -1) return found;
        }

        // If no selected_id, find the single index whose value is "true"
        for (let i = 0; i < (item.matrix_data || []).length; i++) {
          const row = item.matrix_data[i];
          const rId = String(row.id ?? i);
          if (
            parsed[rId] === "true" ||
            parsed[rId] === true ||
            parsed[String(i)] === "true" ||
            parsed[String(i)] === true
          ) {
            return i;
          }
        }
      }
      return null;
    } catch {
      return null;
    }
  }, [isMatrix, draftAnswer, item.matrix_data]);

  const handleSelectMatrixChoice = (chosenIdx: number) => {
    if (isAnswered) return;
    const chosenRow = item.matrix_data[chosenIdx];
    const chosenRowId = String(chosenRow?.id ?? chosenIdx);

    const payloadObj: Record<string, string> = {
      selected_id: String(chosenIdx),
      selected_row_id: chosenRowId,
    };

    (item.matrix_data || []).forEach((row, idx) => {
      const isPick = idx === chosenIdx;
      const val = isPick ? "true" : "false";

      // Key by numeric index (e.g. "0": "true", "1": "false")
      payloadObj[String(idx)] = val;
      // Also key by row.id if present
      if (row.id !== undefined && row.id !== null) {
        payloadObj[String(row.id)] = val;
      }
    });

    setDraftAnswer(JSON.stringify(payloadObj));
  };

  const hasDraftSelection = useMemo(() => {
    if (isMC) return Boolean(draftAnswer);
    if (isComplex) return complexSelectedKeys.length > 0;
    if (isMatrix) return selectedMatrixIdx !== null;
    if (isEssay) return Boolean(draftAnswer && String(draftAnswer).trim().length > 0);
    return false;
  }, [isMC, isComplex, isMatrix, isEssay, draftAnswer, complexSelectedKeys, selectedMatrixIdx]);

  const handleSubmit = async () => {
    if (!hasDraftSelection || isChecking) return;
    await onCheckAnswer(draftAnswer);
    setRetryMode(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden select-none">
      {/* Card Header: number + badges + answer status (Same as ExamQuestionView) */}
      <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Number badge */}
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-sm font-bold shrink-0 border border-blue-100 dark:border-blue-900/50">
            {item.question_number}
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2">
            {isMC && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Pilihan Ganda
              </span>
            )}
            {isComplex && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800">
                <ListChecks className="h-3.5 w-3.5" />
                PG Kompleks (Pilih Lebih Dari 1)
              </span>
            )}
            {isMatrix && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Benar - Salah
              </span>
            )}
            {isEssay && (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800">
                <FileText className="h-3.5 w-3.5" />
                Essay / Uraian
              </span>
            )}

            {item.difficulty === "easy" ? (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                Mudah
              </span>
            ) : item.difficulty === "hard" ? (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800">
                Sulit
              </span>
            ) : item.difficulty === "medium" ? (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800">
                Sedang
              </span>
            ) : null}
          </div>
        </div>

        {/* Answer Status (Instant Feedback) */}
        {isAnswered && (
          <div className="flex items-center gap-2">
            {isCorrect ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Benar (+{item.score})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800">
                <XCircle className="h-3.5 w-3.5" />
                Salah (+0)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Body: Question text & Options */}
      <div className="p-6 sm:p-7 space-y-6">
        {/* Question stimulus text */}
        <div
          className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed prose prose-base dark:prose-invert max-w-none [&_p]:m-0 [&_strong]:font-bold select-none cursor-default"
          dangerouslySetInnerHTML={{ __html: item.question_text }}
        />

        {/* Case 1: Pilihan Ganda Tunggal (Radio pill cards) */}
        {isMC && item.options && item.options.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Pilihan Jawaban (Pilih 1)
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {item.options.map((option) => {
                const isSelected =
                  isOptionSelected(option, draftAnswer) ||
                  (!retryMode && isOptionSelected(option, item.selected_answer));
                const isAnswerKey =
                  isAnswered && isOptionSelected(option, item.correct_answer);

                let borderStyle =
                  "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80";
                let badgeStyle =
                  "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300";

                if (isAnswered) {
                  if (isAnswerKey) {
                    borderStyle =
                      "border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20";
                    badgeStyle = "bg-emerald-600 text-white shadow-xs";
                  } else if (isSelected && !isCorrect) {
                    borderStyle =
                      "border-rose-400 bg-rose-50/80 dark:border-rose-500 dark:bg-rose-950/40 ring-1 ring-rose-400/20";
                    badgeStyle = "bg-rose-600 text-white shadow-xs";
                  }
                } else if (isSelected) {
                  borderStyle =
                    "border-blue-500 bg-blue-50/80 dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500/20";
                  badgeStyle = "bg-blue-600 text-white shadow-xs";
                }

                return (
                  <button
                    key={option.key}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => setDraftAnswer(option.key)}
                    className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer disabled:cursor-default ${borderStyle}`}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${badgeStyle}`}
                      >
                        {option.label}
                      </span>
                      <div
                        className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                          isSelected && !isAnswered
                            ? "text-blue-900 dark:text-blue-200 font-medium"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                        dangerouslySetInnerHTML={{ __html: option.text }}
                      />

                      {/* Right feedback badge */}
                      {isAnswered && isAnswerKey && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs shrink-0 self-start mt-0.5">
                          <CheckCircle2 className="h-3 w-3" />
                          Kunci Jawaban
                        </span>
                      )}
                      {isAnswered && isSelected && !isAnswerKey && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 dark:bg-rose-900/50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700 dark:text-rose-300 shrink-0 self-start mt-0.5">
                          <XCircle className="h-3 w-3" />
                          Jawaban Anda
                        </span>
                      )}
                      {!isAnswered && isSelected && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shrink-0 self-start mt-0.5">
                          <CheckCircle2 className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Case 2: Pilihan Ganda Kompleks (Multi-Select Checkboxes) */}
        {isComplex && item.options && item.options.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">
                Pilihlah satu atau lebih jawaban yang benar (Checkbox)
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {complexSelectedKeys.length} opsi terpilih
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {item.options.map((option) => {
                const isSelected = complexSelectedKeys.includes(option.key);
                return (
                  <button
                    key={option.key}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleToggleComplexOption(option.key)}
                    className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer disabled:cursor-default ${
                      isSelected
                        ? "border-violet-500 bg-violet-50/80 dark:border-violet-500 dark:bg-violet-950/40 ring-1 ring-violet-500/20"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
                    }`}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${
                          isSelected
                            ? "bg-violet-600 text-white shadow-xs"
                            : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {option.label}
                      </span>
                      <div
                        className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                          isSelected
                            ? "text-violet-900 dark:text-violet-200 font-medium"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                        dangerouslySetInnerHTML={{ __html: option.text }}
                      />
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border shrink-0 self-start mt-0.5 transition-all ${
                          isSelected
                            ? "bg-violet-600 border-violet-600 text-white"
                            : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Case 3: Benar - Salah (Radio Button) -> SAME AS EXAM ROOM */}
        {isMatrix && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                Pilihan Jawaban (Pilih 1)
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {selectedMatrixIdx !== null ? "1 opsi terpilih" : "Belum dijawab"}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {(item.matrix_data || []).map((row, rIdx) => {
                const isSelected = selectedMatrixIdx === rIdx;
                const letter = String.fromCharCode(65 + rIdx);

                // Correct answer key in matrix
                const isAnswerKey =
                  isAnswered &&
                  (String(row.correct).toLowerCase() === "true" ||
                    String(row.correct).toLowerCase() === "benar" ||
                    row.correct === "1");

                let borderStyle =
                  "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80";
                let badgeStyle =
                  "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300";

                if (isAnswered) {
                  if (isAnswerKey) {
                    borderStyle =
                      "border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20";
                    badgeStyle = "bg-emerald-600 text-white shadow-xs";
                  } else if (isSelected && !isCorrect) {
                    borderStyle =
                      "border-rose-400 bg-rose-50/80 dark:border-rose-500 dark:bg-rose-950/40 ring-1 ring-rose-400/20";
                    badgeStyle = "bg-rose-600 text-white shadow-xs";
                  }
                } else if (isSelected) {
                  borderStyle =
                    "border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20";
                  badgeStyle = "bg-emerald-600 text-white shadow-xs";
                }

                return (
                  <button
                    key={row.id || rIdx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectMatrixChoice(rIdx)}
                    className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer disabled:cursor-default ${borderStyle}`}
                  >
                    <div className="flex items-start gap-3 w-full">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <div
                        className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                          isSelected && !isAnswered
                            ? "text-emerald-900 dark:text-emerald-200 font-medium"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {row.statement}
                      </div>

                      {/* Right indicators */}
                      {isAnswered && isAnswerKey && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs shrink-0 self-start mt-0.5">
                          <CheckCircle2 className="h-3 w-3" />
                          Kunci Jawaban
                        </span>
                      )}
                      {isAnswered && isSelected && !isAnswerKey && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 dark:bg-rose-900/50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700 dark:text-rose-300 shrink-0 self-start mt-0.5">
                          <XCircle className="h-3 w-3" />
                          Jawaban Anda
                        </span>
                      )}
                      {!isAnswered && (
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border shrink-0 self-start mt-0.5 transition-all ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                          }`}
                        >
                          {isSelected && (
                            <div className="h-2 w-2 rounded-full bg-white" />
                          )}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Case 4: Essay / Uraian */}
        {isEssay && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Tuliskan Jawaban Essay Anda
              </label>
            </div>
            <textarea
              rows={5}
              value={draftAnswer}
              disabled={isAnswered}
              onChange={(e) => setDraftAnswer(e.target.value)}
              placeholder="Ketikkan uraian jawaban essay Anda di sini..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-100 dark:focus:ring-blue-900/30"
            />
          </div>
        )}

        {/* Action Button: Check Answer or Retry */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          {!isAnswered ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!hasDraftSelection || isChecking}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isChecking ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Memeriksa Jawaban...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Kirim & Periksa Jawaban</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setRetryMode(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Coba Jawab Ulang</span>
            </button>
          )}

          <div className="text-xs text-slate-400">
            {!isAnswered ? (
              <span>Pilih opsi jawaban lalu periksa hasil & pembahasannya.</span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Koreksi instan selesai. Pembahasan terbuka di bawah.
              </span>
            )}
          </div>
        </div>

        {/* Discussion Box (Revealed once answered) */}
        {isAnswered && (
          <div className="rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-yellow-50/50 p-5 dark:border-amber-900/60 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-yellow-950/20 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300 text-xs">
              <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Kunci & Pembahasan Soal</span>
            </div>

            {item.correct_answer && (
              <div className="rounded-lg bg-amber-100/70 dark:bg-amber-900/40 px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
                <span className="font-bold">Kunci Jawaban:</span>{" "}
                <span className="font-semibold uppercase">
                  {item.correct_answer.replace("option_", "Pilihan ")}
                </span>
              </div>
            )}

            {item.discussion ? (
              <div
                className="prose prose-xs sm:prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed text-amber-950/90 dark:text-amber-100/90 [&_img]:max-w-full [&_img]:rounded-lg [&_p]:my-1"
                dangerouslySetInnerHTML={{ __html: item.discussion }}
              />
            ) : (
              <p className="text-xs italic text-amber-800/70 dark:text-amber-400/70">
                Belum ada pembahasan teks yang dicantumkan untuk butir soal ini.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
