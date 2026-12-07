import { useMemo } from "react";
import {
  CheckCircle2,
  FileText,
  MessageSquare,
  Lightbulb,
  Edit2,
  Trash2,
  ListChecks,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import type { Question } from "../../types/question.types";

type QuestionCardProps = {
  question: Question;
  index: number;
  onEdit?: (question: Question) => void;
  onDelete?: (question: Question) => void;
};

export function QuestionCard({
  question,
  index,
  onEdit,
  onDelete,
}: QuestionCardProps) {
  const qType = question.question_type || "multiple_choice";
  const answer = question.answer;
  const optionKeys = [
    "option_1",
    "option_2",
    "option_3",
    "option_4",
    "option_5",
  ] as const;

  // Parse correct answers for complex
  const complexCorrectKeys: string[] = useMemo(() => {
    if (qType !== "multiple_choice_complex" || !answer?.correct_answer) return [];
    try {
      const parsed = JSON.parse(answer.correct_answer);
      return Array.isArray(parsed) ? parsed : [answer.correct_answer];
    } catch {
      return answer.correct_answer.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }, [qType, answer?.correct_answer]);

  // Parse matrix data
  const matrixRows = useMemo(() => {
    if (qType !== "matrix" || !answer) return [];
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
  }, [qType, answer]);

  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-sm ring-0 overflow-hidden">
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {/* Number badge */}
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-sm font-bold shrink-0 border border-blue-100 dark:border-blue-900/50">
              {index + 1}
            </div>

            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              {/* Type & Difficulty badges */}
              <div className="flex flex-wrap items-center gap-2">
                {qType === "multiple_choice" && (
                  <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800">
                    <CheckCircle2 className="h-3 w-3" />
                    Pilihan Ganda
                  </span>
                )}
                {qType === "multiple_choice_complex" && (
                  <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-400 dark:border-violet-800">
                    <ListChecks className="h-3 w-3" />
                    PG Kompleks (Multi-Select)
                  </span>
                )}
                {qType === "matrix" && (
                  <span className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-400 dark:border-teal-800">
                    <CheckCircle2 className="h-3 w-3" />
                    Benar - Salah
                  </span>
                )}
                {qType === "essay" && (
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

              {/* Question text */}
              <div
                className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
                dangerouslySetInnerHTML={{ __html: question.question }}
              />
            </div>
          </div>

          {/* Action buttons */}
          {(onEdit || onDelete) && (
            <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(question)}
                  title="Ubah Butir Soal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(question)}
                  title="Hapus Butir Soal"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 transition cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Options (multiple choice & multiple choice complex) */}
        {(qType === "multiple_choice" || qType === "multiple_choice_complex") && answer && (
          <div className="border-b border-slate-100 dark:border-slate-800 p-5">
            <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <MessageSquare className="h-3 w-3" />
              Pilihan Jawaban
            </div>
            <div className="flex flex-col gap-2">
              {optionKeys.map((key, i) => {
                const optionValue = answer[key];
                if (!optionValue) return null;
                const isCorrect =
                  qType === "multiple_choice"
                    ? answer.correct_answer === key
                    : complexCorrectKeys.includes(key);
                const label = String.fromCharCode(65 + i);

                return (
                  <div
                    key={key}
                    className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm transition ${
                      isCorrect
                        ? qType === "multiple_choice_complex"
                          ? "bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800"
                          : "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold shrink-0 ${
                        isCorrect
                          ? qType === "multiple_choice_complex"
                            ? "bg-violet-600 text-white"
                            : "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {label}
                    </span>
                    <div
                      className={`pt-0.5 min-w-0 flex-1 prose prose-sm dark:prose-invert max-w-none [&_p]:m-0 ${
                        isCorrect
                          ? qType === "multiple_choice_complex"
                            ? "text-violet-900 dark:text-violet-200 font-medium"
                            : "text-emerald-800 dark:text-emerald-300 font-medium"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                      dangerouslySetInnerHTML={{ __html: optionValue }}
                    />
                    {isCorrect && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 ml-auto">
                        <CheckCircle2 className="h-4 w-4" />
                        Kunci Benar
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Matrix / Benar - Salah Options */}
        {qType === "matrix" && matrixRows.length > 0 && (
          <div className="border-b border-slate-100 dark:border-slate-800 p-5">
            <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />
              Pilihan Opsi & Kunci Jawaban Benar - Salah
            </div>
            <div className="flex flex-col gap-2">
              {matrixRows.map((row: any, rIdx: number) => {
                const isBenar = String(row.correct || "").toLowerCase() === "true" || row.correct === "benar";
                const letter = String.fromCharCode(65 + rIdx);
                return (
                  <div
                    key={row.id || rIdx}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-xs transition ${
                      isBenar
                        ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold shrink-0 ${
                        isBenar
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {letter}
                    </span>
                    <div className="pt-0.5 min-w-0 flex-1 font-medium">
                      {row.statement}
                    </div>
                    {isBenar && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 ml-auto">
                        <CheckCircle2 className="h-4 w-4" />
                        Kunci Benar
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Essay answer */}
        {qType === "essay" && answer?.essay && (
          <div className="border-b border-slate-100 dark:border-slate-800 p-5">
            <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <FileText className="h-3 w-3" />
              Kunci Jawaban / Rubrik Essay
            </div>
            <div
              className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: answer.essay }}
            />
          </div>
        )}

        {/* Discussion */}
        {question.discussion && (
          <div className="p-5">
            <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wide text-amber-500 dark:text-amber-400">
              <Lightbulb className="h-3 w-3" />
              Pembahasan Soal
            </div>
            <div
              className="rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: question.discussion }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
