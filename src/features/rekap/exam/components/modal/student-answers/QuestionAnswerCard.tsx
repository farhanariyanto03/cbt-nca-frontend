import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { StudentAnswerItem, StudentAnswerOption } from "../../../types/rekap-student-answer.types";
import type { ExamQuestionItem } from "@/features/operasional/exam/types/exam.type";
import { MultipleChoiceOptions } from "./MultipleChoiceOptions";
import { MatrixOptions } from "./MatrixOptions";
import { EssayAnswerSection } from "./EssayAnswerSection";
import { GradingScorePanel } from "./GradingScorePanel";
import { QuestionDiscussion } from "./QuestionDiscussion";
import {
  getQuestionCardStatusClass,
  getScorePillClass,
} from "./studentAnswersStyles";

interface QuestionAnswerCardProps {
  item: StudentAnswerItem;
  eq?: ExamQuestionItem;
  options: StudentAnswerOption[];
  isCorrect: boolean;
  displayScore: number;
  essayScores: Record<string, string>;
  gradingId: string | null;
  isGradePending: boolean;
  onScoreChange: (answerId: string, value: string) => void;
  onSaveGrade: (item: StudentAnswerItem) => void;
}

export function QuestionAnswerCard({
  item,
  eq,
  options,
  isCorrect,
  displayScore,
  essayScores,
  gradingId,
  isGradePending,
  onScoreChange,
  onSaveGrade,
}: QuestionAnswerCardProps) {
  const isMC = item.question_type === "multiple_choice";
  const isComplex = item.question_type === "multiple_choice_complex";
  const isMatrix = item.question_type === "matrix";
  const isEssay = item.question_type === "essay";

  const isUnanswered = !isEssay && !item.selected_answer;
  const isWrong = !isEssay && Boolean(item.selected_answer) && !isCorrect;

  const cardStatusClass = getQuestionCardStatusClass(isCorrect, isWrong);
  const scorePillClass = getScorePillClass(
    isCorrect,
    displayScore,
    isUnanswered,
    isEssay
  );

  const currentScoreInput =
    essayScores[item.id] !== undefined
      ? essayScores[item.id]
      : String(item.score ?? "");

  const isSaving = isGradePending && gradingId === item.id;

  const getQuestionTypeLabel = () => {
    if (isMC) return "Pilihan Ganda";
    if (isComplex) return "PG Kompleks";
    if (isMatrix) return "Benar - Salah";
    return "Essay";
  };

  return (
    <div className={`rounded-2xl border p-5 transition-all ${cardStatusClass}`}>
      {/* Top Bar of each Question */}
      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-900/50">
            {item.question_number}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Soal Nomor {item.question_number}
          </span>
          <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 dark:text-slate-400 capitalize">
            {getQuestionTypeLabel()}
          </span>
          {item.is_doubtful && (
            <span className="inline-flex items-center rounded-md bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800 px-1.5 py-0.5 text-[10px] font-semibold">
              Ragu-ragu
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">
            Bobot:{" "}
            <strong className="text-slate-700 dark:text-slate-300">
              {item.weight}
            </strong>
          </span>

          {!isEssay ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${scorePillClass}`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Benar (+{displayScore})
                </>
              ) : displayScore > 0 ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Sebagian Benar (+{displayScore})
                </>
              ) : isUnanswered ? (
                <>
                  <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                  Tidak Dijawab (0)
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5" />
                  Salah (0)
                </>
              )}
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${scorePillClass}`}
            >
              Skor: {displayScore}
            </span>
          )}
        </div>
      </div>

      {/* Question Text */}
      <div
        className="prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 text-sm leading-relaxed mb-4"
        dangerouslySetInnerHTML={{ __html: item.question_text }}
      />

      {/* Multiple Choice & Complex Options */}
      {(isMC || isComplex) && (
        <MultipleChoiceOptions
          item={item}
          options={options}
          isComplex={isComplex}
          isCorrect={isCorrect}
        />
      )}

      {/* PG Kompleks Grading Panel */}
      {isComplex && (
        <div className="mt-4">
          <GradingScorePanel
            item={item}
            title="Penilaian / Koreksi Nilai PG Kompleks"
            displayScore={displayScore}
            currentValue={currentScoreInput}
            step="0.1"
            isSaving={isSaving}
            onScoreChange={(val) => onScoreChange(item.id, val)}
            onSave={() => onSaveGrade(item)}
          />
        </div>
      )}

      {/* Matrix / Benar - Salah Options */}
      {isMatrix && <MatrixOptions item={item} eq={eq} />}

      {/* Essay Answer & Grading */}
      {isEssay && (
        <div className="mt-3 space-y-3">
          <EssayAnswerSection essayAnswer={item.essay_answer} />
          <GradingScorePanel
            item={item}
            title="Penilaian Soal Essay"
            currentValue={currentScoreInput}
            step="0.5"
            isSaving={isSaving}
            onScoreChange={(val) => onScoreChange(item.id, val)}
            onSave={() => onSaveGrade(item)}
          />
        </div>
      )}

      {/* Discussion / Pembahasan */}
      <QuestionDiscussion discussion={item.discussion} />
    </div>
  );
}
