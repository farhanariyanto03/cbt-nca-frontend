import { Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Controller, type Control } from "react-hook-form";
import { FormField } from "./FormField";
import type { QuestionFormValues } from "../../schemas/question.schema";

export interface DiscussionFieldProps {
  control: Control<QuestionFormValues>;
  error?: string;
}

export function DiscussionField({ control, error }: DiscussionFieldProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Pembahasan Soal (Opsional)
          </h2>
        </div>
        <FormField label="Teks Pembahasan" error={error}>
          <Controller
            name="discussion"
            control={control}
            render={({ field }) => (
              <RichTextEditor
                value={field.value || ""}
                onChange={field.onChange}
                placeholder="Tuliskan pembahasan lengkap soal ini agar siswa dapat mempelajarinya setelah ujian..."
                height={160}
              />
            )}
          />
        </FormField>
      </CardContent>
    </Card>
  );
}
