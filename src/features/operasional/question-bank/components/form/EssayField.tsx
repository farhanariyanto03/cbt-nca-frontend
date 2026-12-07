import { FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Controller, type Control } from "react-hook-form";
import { FormField } from "./FormField";
import type { QuestionFormValues } from "../../schemas/question.schema";

export interface EssayFieldProps {
  control: Control<QuestionFormValues>;
  error?: string;
}

export function EssayField({ control, error }: EssayFieldProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Pedoman Kunci Jawaban / Rubrik Penilaian Essay
            </h2>
            <p className="text-[11.5px] text-amber-600 dark:text-amber-400 font-medium">
              Acuan jawaban yang diharapkan atau rubrik penskoran untuk tentor
            </p>
          </div>
        </div>

        <FormField label="Kunci Jawaban / Rubrik Penilaian" error={error}>
          <Controller
            name="answer.essay"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                value={field.value || ""}
                onChange={field.onChange}
                placeholder="Tuliskan poin-poin acuan jawaban yang diharapkan atau rubrik penskoran untuk tentor..."
                height={180}
              />
            )}
          />
        </FormField>
      </CardContent>
    </Card>
  );
}
