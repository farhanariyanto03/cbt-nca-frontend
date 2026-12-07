import { CheckCircle2 } from "lucide-react";
import type { StudentAnswerItem } from "../../../types/rekap-student-answer.types";
import type { ExamQuestionItem } from "@/features/operasional/exam/types/exam.type";
import { parseMatrixState } from "./studentAnswersUtils";
import { ANSWER_BADGE_STYLES, getOptionItemStyles } from "./studentAnswersStyles";

interface MatrixOptionsProps {
  item: StudentAnswerItem;
  eq?: ExamQuestionItem;
}

export function MatrixOptions({ item, eq }: MatrixOptionsProps) {
  const rawMat =
    item.matrix_data ||
    (eq?.question?.answer as any)?.matrix_data ||
    [];
  const mData: any[] = Array.isArray(rawMat) ? rawMat : [];
  const { sChoices, selectedRowId } = parseMatrixState(item.selected_answer);

  if (mData.length === 0) return null;

  return (
    <div className="mt-3 space-y-2">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">
        Pilihan Jawaban (Benar - Salah)
      </span>
      <div className="space-y-2">
        {mData.map((row: any, rIdx: number) => {
          const rowIdStr = String(row.id ?? rIdx + 1);
          const isActualCorrect =
            String(row.correct || "").toLowerCase() === "true" ||
            row.correct === "benar";
          const isStudentPick =
            selectedRowId === rowIdStr || sChoices[rowIdStr] === "true";
          const letter = String.fromCharCode(65 + rIdx);

          const styles = getOptionItemStyles(isStudentPick, isActualCorrect, {
            isMatrix: true,
          });

          return (
            <div
              key={row.id || rIdx}
              className={`flex items-start gap-3 rounded-xl border p-3 text-xs transition ${styles.container}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${styles.badge}`}
              >
                {letter}
              </span>
              <div className="flex-1 pt-0.5 prose prose-xs dark:prose-invert max-w-none text-xs leading-relaxed [&_p]:m-0">
                <span>{row.statement}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                {isStudentPick && (
                  <span
                    className={
                      isActualCorrect
                        ? ANSWER_BADGE_STYLES.studentPickCorrect
                        : ANSWER_BADGE_STYLES.studentPickIncorrect
                    }
                  >
                    Jawaban Siswa
                  </span>
                )}
                {isActualCorrect && (
                  <span className={ANSWER_BADGE_STYLES.answerKey}>
                    <CheckCircle2 className="h-3 w-3" />
                    Kunci Jawaban
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
