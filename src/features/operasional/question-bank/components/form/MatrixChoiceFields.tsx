import { CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { FieldErrors } from "react-hook-form";
import type { QuestionFormValues } from "../../schemas/question.schema";

export interface MatrixRowItem {
  id: number | string;
  statement: string;
  correct: string;
}

export interface MatrixChoiceFieldsProps {
  rows: MatrixRowItem[];
  errors: FieldErrors<QuestionFormValues>;
  onStatementChange: (index: number, text: string) => void;
  onSetCorrectRow: (index: number) => void;
}

export function MatrixChoiceFields({
  rows,
  errors,
  onStatementChange,
  onSetCorrectRow,
}: MatrixChoiceFieldsProps) {
  const matrixError = errors.answer?.matrix_data;

  return (
    <Card className="gap-0 rounded-2xl border border-teal-200/80 dark:border-teal-900/50 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Pilihan Opsi & Kunci Jawaban Benar - Salah
              </h2>
              <p className="text-[11.5px] text-teal-600 dark:text-teal-400 font-medium">
                Tentukan opsi jawaban dan pilih 1 opsi yang merupakan kunci jawaban benar
              </p>
            </div>
          </div>
        </div>

        {matrixError && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 p-3 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {typeof matrixError === "object" && "message" in matrixError
              ? String((matrixError).message)
              : "Periksa kembali kelengkapan baris opsi."}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4">Teks Opsi</th>
                <th className="py-3 px-4 w-48 text-center">Kunci Jawaban</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row, idx) => {
                const isCorrect =
                  String(row.correct || "").toLowerCase() === "true" || row.correct === "benar";

                return (
                  <tr
                    key={row.id || idx}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition"
                  >
                    <td className="py-3 px-4 text-center font-bold text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={row.statement}
                        onChange={(e) => onStatementChange(idx, e.target.value)}
                        placeholder={`Contoh: ${idx === 0 ? "Benar" : "Salah"}...`}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onSetCorrectRow(idx)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                          isCorrect
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                            : "bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isCorrect ? "Kunci Benar" : "Pilih Kunci"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
