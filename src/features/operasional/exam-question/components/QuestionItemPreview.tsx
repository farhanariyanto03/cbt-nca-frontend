import { useMemo } from "react";
import {
  CheckCircle2,
  FileText,
  MessageSquare,
  Lightbulb,
  Scale,
  ListChecks,
} from "lucide-react";
import type {
  Question,
  MatrixStatementItem,
} from "@/features/operasional/question-bank/types/question.types";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

type QuestionItemPreviewProps = {
  question: Question;
  index: number;
  isSelected?: boolean;
  weight?: number;
  onToggleSelect?: (questionId: string, selected: boolean) => void;
  onWeightChange?: (questionId: string, weight: number) => void;
};

export function QuestionItemPreview({
  question,
  index,
  isSelected = false,
  weight = 1,
  onToggleSelect,
  onWeightChange,
}: QuestionItemPreviewProps) {
  const qType = question.question_type;
  const isMultipleChoice = qType === "multiple_choice";
  const isComplex = qType === "multiple_choice_complex";
  const isMatrix = qType === "matrix";
  const isEssay = qType === "essay";
  const answer = question.answer;

  const optionKeys = [
    "option_1",
    "option_2",
    "option_3",
    "option_4",
    "option_5",
  ] as const;

  // Parse complex correct keys (array or JSON string)
  const complexCorrectKeys = useMemo<string[]>(() => {
    if (!isComplex || !answer?.correct_answer) return [];
    if (Array.isArray(answer.correct_answer)) return answer.correct_answer;
    if (typeof answer.correct_answer === "string") {
      try {
        const parsed = JSON.parse(answer.correct_answer);
        return Array.isArray(parsed) ? parsed : [answer.correct_answer];
      } catch {
        return [answer.correct_answer];
      }
    }
    return [];
  }, [isComplex, answer?.correct_answer]);

  // Parse matrix data
  const matrixRows = useMemo<MatrixStatementItem[]>(() => {
    if (!isMatrix || !answer) return [];
    const raw = answer.matrix_data;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw) || [];
      } catch {
        return [];
      }
    }
    return [];
  }, [isMatrix, answer]);

  const handleSelectToggle = (checked: boolean) => {
    onToggleSelect?.(question.id, checked);
  };

  const handleWeightInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    onWeightChange?.(question.id, isNaN(val) ? 0 : Math.max(0, val));
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isSelected
          ? "border-blue-300 dark:border-blue-700/80 bg-white dark:bg-slate-900 shadow-sm ring-1 ring-blue-500/20"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-90 hover:opacity-100 shadow-2xs"
      }`}
    >
      {/* Question Header & Action Bar */}
      <div
        className={`p-4 border-b transition-colors ${
          isSelected
            ? "border-blue-100 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20"
            : "border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Checkbox + Number + Type Badge */}
          <div className="flex items-center gap-3">
            {/* Selection Checkbox */}
            <label
              htmlFor={`select-q-${question.id}`}
              className="flex items-center gap-2 cursor-pointer select-none group"
            >
              <Checkbox
                id={`select-q-${question.id}`}
                checked={isSelected}
                onCheckedChange={handleSelectToggle}
                className="cursor-pointer data-checked:bg-blue-600 data-checked:border-blue-600"
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                {isSelected ? "Soal Terpilih" : "Pilih Soal Ini"}
              </span>
            </label>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            {/* Index Badge */}
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold shrink-0 border border-slate-200 dark:border-slate-700">
              #{index + 1}
            </div>

            {/* Question Type Badge */}
            {isMultipleChoice && (
              <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800">
                <CheckCircle2 className="h-3 w-3" />
                Pilihan Ganda
              </span>
            )}
            {isComplex && (
              <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800">
                <ListChecks className="h-3 w-3" />
                PG Kompleks (Multi-Select)
              </span>
            )}
            {isMatrix && (
              <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-400 dark:border-teal-800">
                <CheckCircle2 className="h-3 w-3" />
                Benar - Salah
              </span>
            )}
            {isEssay && (
              <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800">
                <FileText className="h-3 w-3" />
                Essay / Uraian
              </span>
            )}

            {question.difficulty === "easy" ? (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                Mudah
              </span>
            ) : question.difficulty === "hard" ? (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800">
                Sulit
              </span>
            ) : (
              <span className="inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800">
                Sedang
              </span>
            )}
          </div>

          {/* Right: Dynamic Weight Input when selected */}
          {isSelected && (
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800/90 border border-blue-200 dark:border-blue-800/80 px-3 py-1.5 rounded-xl shadow-2xs animate-in fade-in-50 duration-200">
              <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <Scale className="h-3.5 w-3.5" />
                <span className="text-xs font-bold">Bobot:</span>
              </div>

              {/* Number Input */}
              <div className="w-24">
                <Input
                  type="number"
                  min="0"
                  step="any"
                  value={weight}
                  onChange={handleWeightInputChange}
                  placeholder="1"
                  className="h-7 text-xs font-bold text-center px-2 rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Question Text Preview */}
        <div className="mt-3 pt-2.5 border-t border-slate-100/80 dark:border-slate-800/50">
          <div
            className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 font-medium"
            dangerouslySetInnerHTML={{ __html: question.question }}
          />
        </div>
      </div>

      {/* Multiple Choice & PG Kompleks Options */}
      {(isMultipleChoice || isComplex) && answer && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 space-y-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
            <MessageSquare className="h-3 w-3" />
            Pilihan Jawaban
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {optionKeys.map((key, i) => {
              const optionValue = answer[key];
              if (!optionValue) return null;
              const isCorrect = isMultipleChoice
                ? answer.correct_answer === key
                : complexCorrectKeys.includes(key);
              const label = String.fromCharCode(65 + i);

              return (
                <div
                  key={key}
                  className={`flex items-start gap-2.5 rounded-lg px-3 py-2 text-xs transition ${
                    isCorrect
                      ? isComplex
                        ? "bg-violet-50/80 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/80 text-violet-900 dark:text-violet-300 font-medium"
                        : "bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-emerald-900 dark:text-emerald-300 font-medium"
                      : "bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold shrink-0 ${
                      isCorrect
                        ? isComplex
                          ? "bg-violet-600 text-white"
                          : "bg-emerald-600 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {label}
                  </span>
                  <div
                    className="pt-0.5 flex-1 min-w-0 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
                    dangerouslySetInnerHTML={{ __html: optionValue }}
                  />
                  {isCorrect && (
                    <span
                      className={`inline-flex items-center gap-1 text-[10.5px] font-semibold shrink-0 ml-auto self-center ${
                        isComplex
                          ? "text-violet-600 dark:text-violet-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Kunci
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matrix / Benar - Salah Options */}
      {isMatrix && matrixRows.length > 0 && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 space-y-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
            <CheckCircle2 className="h-3 w-3 text-teal-500" />
            Pilihan Opsi & Kunci Jawaban Benar - Salah
          </div>
          <div className="flex flex-col gap-2">
            {matrixRows.map((row: MatrixStatementItem, rIdx: number) => {
              const isTrue = row.correct === "true" || row.correct === true;
              const letter = String.fromCharCode(65 + rIdx);
              return (
                <div
                  key={row.id ?? rIdx}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                    isTrue
                      ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md text-xs font-bold shrink-0 ${
                      isTrue
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {letter}
                  </span>
                  <div className="pt-0.5 min-w-0 flex-1 font-medium text-slate-800 dark:text-slate-200">
                    {row.statement || "-"}
                  </div>
                  {isTrue && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Kunci Benar
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Essay Answer */}
      {isEssay && answer?.essay && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            <FileText className="h-3 w-3" />
            Kunci Jawaban Essay
          </div>
          <div
            className="rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
            dangerouslySetInnerHTML={{ __html: answer.essay }}
          />
        </div>
      )}

      {/* Discussion */}
      {question.discussion && (
        <div className="p-4 bg-amber-50/30 dark:bg-amber-950/10">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1.5">
            <Lightbulb className="h-3 w-3" />
            Pembahasan Soal
          </div>
          <div
            className="rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/50 p-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
            dangerouslySetInnerHTML={{ __html: question.discussion }}
          />
        </div>
      )}
    </div>
  );
}
