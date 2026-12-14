import { useMemo } from "react";
import {
  CheckCircle2,
  FileText,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  ListChecks,
} from "lucide-react";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import type { ProcessedQuestion } from "../../types/room.types";

interface ExamQuestionViewProps {
  activeQuestion: ProcessedQuestion;
  activeIndex: number;
  totalQuestions: number;
  currentAnswer: string;
  isActiveDoubtful: boolean;
  onSelectOption: (questionId: string, optionKey: string) => void;
  onEssayChange: (questionId: string, text: string) => void;
  onEssayBlur: (questionId: string) => void;
  onToggleDoubtful: (questionId: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function ExamQuestionView({
  activeQuestion,
  activeIndex,
  totalQuestions,
  currentAnswer,
  isActiveDoubtful,
  onSelectOption,
  onEssayChange,
  onEssayBlur,
  onToggleDoubtful,
  onPrev,
  onNext,
  onFinish,
}: ExamQuestionViewProps) {
  const cleanCharCount = useMemo(() => {
    if (!currentAnswer) return 0;
    return currentAnswer
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim().length;
  }, [currentAnswer]);

  // Parse multi-select keys for multiple_choice_complex
  const complexSelectedKeys: string[] = useMemo(() => {
    if (activeQuestion.questionType !== "multiple_choice_complex" || !currentAnswer) return [];
    try {
      const parsed = JSON.parse(currentAnswer);
      return Array.isArray(parsed) ? parsed : [currentAnswer];
    } catch {
      return currentAnswer.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }, [activeQuestion.questionType, currentAnswer]);

  const handleToggleComplexOption = (optKey: string) => {
    let updated: string[];
    if (complexSelectedKeys.includes(optKey)) {
      updated = complexSelectedKeys.filter((k) => k !== optKey);
    } else {
      updated = [...complexSelectedKeys, optKey];
    }
    onSelectOption(activeQuestion.id, JSON.stringify(updated));
  };

  // Parse matrix statements choices and selected row ID
  const selectedMatrixRowId = useMemo(() => {
    if (activeQuestion.questionType !== "matrix" || !currentAnswer) return null;
    try {
      const parsed = JSON.parse(currentAnswer);
      if (typeof parsed === "object" && parsed !== null) {
        if (parsed.selected_id) return String(parsed.selected_id);
        // If parsed is {"1": "true", "2": "false"}, find the key with "true"
        for (const [key, val] of Object.entries(parsed)) {
          if (String(val).toLowerCase() === "true" || val === true) return String(key);
        }
      }
      return String(currentAnswer);
    } catch {
      return String(currentAnswer);
    }
  }, [activeQuestion.questionType, currentAnswer]);

  const handleSelectMatrixChoice = (rowId: string | number) => {
    const selectedIdStr = String(rowId);
    const payloadObj: Record<string, string> = {
      selected_id: selectedIdStr,
    };
    (activeQuestion.matrixData || []).forEach((row, idx) => {
      const idStr = String(row.id ?? idx + 1);
      payloadObj[idStr] = idStr === selectedIdStr ? "true" : "false";
    });

    onSelectOption(activeQuestion.id, JSON.stringify(payloadObj));
  };

  return (
    <div className="space-y-4">
      {/* Question Card */}
      <div
        onContextMenu={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.tagName === "TEXTAREA" ||
            target.tagName === "INPUT" ||
            target.tagName === "IFRAME" ||
            target.closest(".tox")
          ) {
            return;
          }
          e.preventDefault();
        }}
        onCopy={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.tagName === "TEXTAREA" ||
            target.tagName === "INPUT" ||
            target.tagName === "IFRAME" ||
            target.closest(".tox")
          ) {
            return;
          }
          e.preventDefault();
        }}
        className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden select-none"
      >
        {/* Card Header: number + badges + ragu-ragu */}
        <div className="border-b border-slate-100 dark:border-slate-800/80 px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {/* Number badge */}
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-xs sm:text-sm font-bold shrink-0 border border-blue-100 dark:border-blue-900/50">
              {activeQuestion.number}
            </div>

            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2">
              {activeQuestion.questionType === "multiple_choice" && (
                <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Pilihan Ganda
                </span>
              )}
              {activeQuestion.questionType === "multiple_choice_complex" && (
                <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800">
                  <ListChecks className="h-3.5 w-3.5" />
                  PG Kompleks (Pilih Lebih Dari 1)
                </span>
              )}
              {activeQuestion.questionType === "matrix" && (
                <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Benar - Salah
                </span>
              )}
              {activeQuestion.questionType === "essay" && (
                <span className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800">
                  <FileText className="h-3.5 w-3.5" />
                  Essay / Uraian
                </span>
              )}
            </div>
          </div>

          {/* Doubtful Toggle */}
          <button
            type="button"
            onClick={() => onToggleDoubtful(activeQuestion.id)}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              isActiveDoubtful
                ? "bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 shadow-xs"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-700"
            }`}
          >
            <Flag
              className={`h-3.5 w-3.5 ${
                isActiveDoubtful ? "fill-amber-500 text-amber-500" : ""
              }`}
            />
            <span>{isActiveDoubtful ? "Ragu-ragu" : "Tandai Ragu"}</span>
          </button>
        </div>

        {/* Card Body: Question text & Options */}
        <div className="p-4 sm:p-7 space-y-5 sm:space-y-6">
          {/* Question text / Stimulus */}
          <div
            className="text-sm sm:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed prose prose-sm sm:prose-base dark:prose-invert max-w-none [&_p]:m-0 [&_strong]:font-bold select-none cursor-default break-words"
            dangerouslySetInnerHTML={{ __html: activeQuestion.questionHtml }}
          />

          {/* Case 1: Pilihan Ganda Tunggal */}
          {activeQuestion.questionType === "multiple_choice" && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Pilihan Jawaban (Pilih 1)
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {activeQuestion.options.map((option) => {
                  const isSelected = currentAnswer === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => onSelectOption(activeQuestion.id, option.key)}
                      className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer ${
                        isSelected
                          ? "border-blue-500 bg-blue-50/80 dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500/20"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <div className="flex items-start gap-3 w-full">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${
                            isSelected
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {option.label}
                        </span>
                        <div
                          className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                            isSelected
                              ? "text-blue-900 dark:text-blue-200 font-medium"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                          dangerouslySetInnerHTML={{ __html: option.textHtml }}
                        />
                        {isSelected && (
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
          {activeQuestion.questionType === "multiple_choice_complex" && (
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
                {activeQuestion.options.map((option) => {
                  const isSelected = complexSelectedKeys.includes(option.key);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => handleToggleComplexOption(option.key)}
                      className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer ${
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
                          dangerouslySetInnerHTML={{ __html: option.textHtml }}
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

          {/* Case 3: Benar - Salah (Radio Button) */}
          {activeQuestion.questionType === "matrix" && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                  Pilihan Jawaban (Pilih 1)
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {selectedMatrixRowId ? "1 opsi terpilih" : "Belum dijawab"}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {(activeQuestion.matrixData || []).map((row, rIdx) => {
                  const rowIdStr = String(row.id ?? rIdx + 1);
                  const isSelected = selectedMatrixRowId === rowIdStr;
                  const letter = String.fromCharCode(65 + rIdx);

                  return (
                    <button
                      key={row.id || rIdx}
                      type="button"
                      onClick={() => handleSelectMatrixChoice(row.id ?? rIdx + 1)}
                      className={`relative flex min-h-11 items-start gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-all cursor-pointer ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80"
                      }`}
                    >
                      <div className="flex items-start gap-3 w-full">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold shrink-0 ${
                            isSelected
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {letter}
                        </span>
                        <div
                          className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                            isSelected
                              ? "text-emerald-900 dark:text-emerald-200 font-medium"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {row.statement}
                        </div>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border shrink-0 self-start mt-0.5 transition-all ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                          }`}
                        >
                          {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Case 4: Essay / Uraian */}
          {activeQuestion.questionType === "essay" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Tuliskan Jawaban Essay Anda
                </label>
                <span className="text-[11px] text-slate-400">
                  Mendukung pemformatan teks, daftar, dan tabel
                </span>
              </div>

              <div className="select-text">
                <RichTextEditor
                  key={`essay-${activeQuestion.id}`}
                  value={currentAnswer}
                  onChange={(content) => onEssayChange(activeQuestion.id, content)}
                  onBlur={() => onEssayBlur(activeQuestion.id)}
                  placeholder="Ketikkan uraian jawaban essay Anda di sini..."
                  height={260}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Jawaban akan tersimpan secara otomatis.</span>
                <span className="font-mono tabular-nums">{cleanCharCount} karakter</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Actions */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={activeIndex === 0}
          className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-slate-200 bg-white px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Sebelumnya</span>
        </button>

        <span className="text-[11px] sm:text-xs font-semibold text-slate-400 tabular-nums whitespace-nowrap">
          {activeIndex + 1} / {totalQuestions}
        </span>

        {activeIndex === totalQuestions - 1 ? (
          <button
            type="button"
            onClick={onFinish}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Selesai Ujian</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="flex items-center gap-1 sm:gap-1.5 rounded-xl bg-blue-600 px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs font-bold text-white hover:bg-blue-700 shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>Selanjutnya</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
