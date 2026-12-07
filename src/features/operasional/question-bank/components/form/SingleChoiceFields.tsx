import { MessageSquare, AlertCircle, CheckCircle2, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Controller, type Control, type FieldErrors, type FieldPath } from "react-hook-form";
import type { QuestionFormValues } from "../../schemas/question.schema";
import { CHOICE_OPTIONS } from "../../constants/question.constants";

export interface SingleChoiceFieldsProps {
  control: Control<QuestionFormValues>;
  errors: FieldErrors<QuestionFormValues>;
  selectedKey?: string;
  onSelectKey: (key: string) => void;
}

export function SingleChoiceFields({
  control,
  errors,
  selectedKey,
  onSelectKey,
}: SingleChoiceFieldsProps) {
  const correctAnswerError = errors.answer?.correct_answer;
  const answerErrors = errors.answer as Record<string, { message?: string } | undefined> | undefined;

  const getErrorMessage = (err: unknown): string | null => {
    if (typeof err === "object" && err !== null && "message" in err) {
      const msg = (err as { message?: unknown }).message;
      if (typeof msg === "string") return msg;
    }
    return null;
  };

  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-blue-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Pilihan Jawaban & Kunci Jawaban
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Pilih <strong className="text-blue-600 dark:text-blue-400">1 tombol radio</strong> sebagai kunci jawaban
          </span>
        </div>

        {correctAnswerError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 p-3 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {getErrorMessage(correctAnswerError) || "Pilih salah satu kunci jawaban yang benar"}
          </div>
        )}

        <div className="flex flex-col gap-5">
          {CHOICE_OPTIONS.map(({ key, label, name, required }) => {
            const isCorrect = selectedKey === key;
            const optionError = answerErrors?.[key]?.message;

            return (
              <div
                key={key}
                className={`flex flex-col gap-2.5 p-4 rounded-xl border transition-all ${
                  optionError
                    ? "border-red-500 bg-red-50/20 dark:bg-red-950/10 ring-1 ring-red-500/30"
                    : isCorrect
                    ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 ring-1 ring-emerald-500/30"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                        isCorrect
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {label}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {name}
                      {required && <span className="ml-1 text-red-400">*</span>}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectKey(key)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                      isCorrect
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isCorrect ? "Kunci Jawaban" : "Pilih Kunci"}
                  </button>
                </div>

                <Controller
                  name={`answer.${key}` as FieldPath<QuestionFormValues>}
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      placeholder={`Tuliskan teks untuk pilihan ${label}...`}
                      height={120}
                      error={Boolean(optionError)}
                    />
                  )}
                />
                {optionError && (
                  <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
                    <X className="h-3 w-3 shrink-0" />
                    {optionError}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
