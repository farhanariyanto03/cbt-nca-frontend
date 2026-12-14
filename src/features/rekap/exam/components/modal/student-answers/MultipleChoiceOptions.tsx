import { CheckCircle2 } from "lucide-react";
import type { StudentAnswerItem, StudentAnswerOption } from "../../../types/rekap-student-answer.types";
import { isOptionMatch, parseComplexAnswerArrays } from "./studentAnswersUtils";
import { ANSWER_BADGE_STYLES, getOptionItemStyles } from "./studentAnswersStyles";

interface MultipleChoiceOptionsProps {
  item: StudentAnswerItem;
  options: StudentAnswerOption[];
  isComplex: boolean;
  isCorrect: boolean;
}

export function MultipleChoiceOptions({
  item,
  options,
  isComplex,
  isCorrect,
}: MultipleChoiceOptionsProps) {
  if (!options || options.length === 0) return null;

  const { correctArr: complexCorrectArr, studentArr: complexStudentArr } = isComplex
    ? parseComplexAnswerArrays(item.correct_answer, item.selected_answer)
    : { correctArr: [], studentArr: [] };

  return (
    <div className="space-y-2 mt-3">
      {options.map((opt: StudentAnswerOption) => {
        const isActualCorrect = isComplex
          ? complexCorrectArr.includes(opt.key)
          : isOptionMatch(opt, item.correct_answer);

        let isStudentPick = isComplex
          ? complexStudentArr.includes(opt.key)
          : isOptionMatch(opt, item.selected_answer);

        // If item is determined to be correct, ensure the correct option is marked as student pick
        // and non-correct options are not marked as student pick (avoids spurious red highlights)
        if (isCorrect && !isComplex) {
          isStudentPick = isActualCorrect;
        }

        const styles = getOptionItemStyles(isStudentPick, isActualCorrect);

        return (
          <div
            key={opt.key}
            className={`flex items-start gap-2.5 sm:gap-3 rounded-xl border p-2.5 sm:p-3 text-xs transition ${styles.container}`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${styles.badge}`}
            >
              {opt.label}
            </span>
            <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
              <div className="pt-0.5 prose prose-xs dark:prose-invert max-w-none text-xs leading-relaxed break-words [&_p]:m-0">
                <span dangerouslySetInnerHTML={{ __html: opt.text }} />
              </div>

              {(isStudentPick || isActualCorrect) && (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0 pt-0.5">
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
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
