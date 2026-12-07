import { HelpCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Controller, type Control } from "react-hook-form";
import { FormField } from "./FormField";
import type { QuestionFormValues } from "../../schemas/question.schema";

export interface QuestionContentFieldProps {
  control: Control<QuestionFormValues>;
  error?: string;
}

export function QuestionContentField({ control, error }: QuestionContentFieldProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-blue-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Isi Pertanyaan Soal / Stimulus
          </h2>
        </div>

        <FormField label="Teks Pertanyaan" required error={error}>
          <Controller
            name="question"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                value={field.value}
                onChange={field.onChange}
                placeholder="Tuliskan pertanyaan atau stimulus teks lengkap di sini..."
                height={240}
                error={Boolean(error)}
              />
            )}
          />
        </FormField>
      </CardContent>
    </Card>
  );
}
