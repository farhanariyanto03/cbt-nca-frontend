import { useState, useMemo, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useRekapStudentAnswers, useGradeEssayAnswer } from "../../hooks/useRekap";
import { useExam } from "@/features/operasional/exam/hooks/useExams";
import type { ExamQuestionItem } from "@/features/operasional/exam/types/exam.type";
import type { StudentAnswerItem } from "../../types/rekap-student-answer.types";
import { showSuccessToast, showErrorToast } from "@/components/ui/sweet-alert";
import { useRateLimitedRefresh } from "@/hooks/useRateLimitedRefresh";
import { StudentAnswersHeader } from "./student-answers/StudentAnswersHeader";
import {
  StudentAnswersFilterToolbar,
  type FilterType,
} from "./student-answers/StudentAnswersFilterToolbar";
import { QuestionAnswerCard } from "./student-answers/QuestionAnswerCard";
import {
  StudentAnswersLoadingSkeleton,
  StudentAnswersErrorState,
  StudentAnswersEmptyState,
} from "./student-answers/StudentAnswersStates";
import {
  getOptionsForItem,
  isItemCorrect,
  getItemScore,
} from "./student-answers/studentAnswersUtils";
import { STUDENT_ANSWERS_THEME } from "./student-answers/studentAnswersStyles";

type StudentAnswersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  examStudentId: string | null;
  studentName?: string;
  examId?: string;
};

export function StudentAnswersModal({
  isOpen,
  onClose,
  examStudentId,
  studentName,
  examId,
}: StudentAnswersModalProps) {
  const [filterType, setFilterType] = useState<FilterType>("all");

  const {
    data: response,
    isLoading,
    isError,
    refetch: refetchAnswers,
    isFetching: isFetchingAnswers,
  } = useRekapStudentAnswers(isOpen ? examStudentId : null);

  const examStudent = response?.data?.exam_student;
  const targetExamId =
    examId ||
    examStudent?.exam_id ||
    examStudent?.exam?.id ||
    (response?.data as any)?.exam?.id;

  const {
    data: examResponse,
    refetch: refetchExam,
    isFetching: isFetchingExam,
  } = useExam(isOpen && targetExamId ? targetExamId : undefined);

  // Safe refetch handler with 5-attempt rate limit & cooldown anti-spam protection
  const performRefresh = useCallback(async () => {
    await Promise.all([
      refetchAnswers(),
      refetchExam ? refetchExam() : Promise.resolve(),
    ]);
  }, [refetchAnswers, refetchExam]);

  const {
    handleRefresh,
    isRefreshing: isRateLimitRefreshing,
    cooldownSeconds,
    lastUpdated,
  } = useRateLimitedRefresh({
    onRefresh: performRefresh,
    maxAttempts: 5,
    windowMs: 30000,
    cooldownSeconds: 30,
    storageKey: examStudentId
      ? `rekap_student_answers_refresh_${examStudentId}`
      : undefined,
    successMessage: "Data lembar jawaban berhasil diperbarui",
  });

  const isRefreshing =
    isRateLimitRefreshing || isFetchingAnswers || isFetchingExam;

  // Map exam questions by question_id, id, and question.id for fast O(1) lookup
  const examQuestionsMap = useMemo(() => {
    const map = new Map<string, ExamQuestionItem>();
    const list: ExamQuestionItem[] =
      examResponse?.data?.exam_questions ||
      examStudent?.exam?.exam_questions ||
      [];
    for (const eq of list) {
      if (eq.question_id) map.set(eq.question_id, eq);
      if (eq.id) map.set(eq.id, eq);
      if (eq.question?.id) map.set(eq.question.id, eq);
    }
    return map;
  }, [examResponse, examStudent]);

  const rawAnswers: StudentAnswerItem[] = useMemo(
    () => (response?.data?.answers || []) as StudentAnswerItem[],
    [response]
  );

  // Enriched answers containing correct_answer & options fallback from exam questions
  const answers: StudentAnswerItem[] = useMemo(() => {
    return rawAnswers.map((ans: StudentAnswerItem): StudentAnswerItem => {
      const eq =
        examQuestionsMap.get(ans.question_id) ||
        examQuestionsMap.get(ans.exam_question_id);
      const eqAnswer = eq?.question?.answer;

      const resolvedCorrectAnswer =
        ans.correct_answer || eqAnswer?.correct_answer || null;

      const resolvedDiscussion =
        ans.discussion || eq?.question?.discussion || null;

      const resolvedWeight =
        Number(ans.weight) > 0
          ? Number(ans.weight)
          : Number(eq?.weight) > 0
          ? Number(eq?.weight)
          : 10;

      const resolvedOptions = getOptionsForItem(ans, eq);

      return {
        ...ans,
        options: resolvedOptions,
        correct_answer: resolvedCorrectAnswer,
        discussion: resolvedDiscussion,
        weight: resolvedWeight,
      };
    });
  }, [rawAnswers, examQuestionsMap]);

  // Statistics
  const stats = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let essay = 0;
    let calculatedTotalScore = 0;

    answers.forEach((ans: StudentAnswerItem) => {
      const correctStatus = isItemCorrect(ans);
      const itemScore = getItemScore(ans);
      calculatedTotalScore += itemScore;

      if (ans.question_type === "essay") {
        essay++;
      } else if (correctStatus) {
        correct++;
      } else {
        incorrect++;
      }
    });

    const apiScore = Number(examStudent?.score || 0);
    const totalScore = Math.max(apiScore, calculatedTotalScore);

    return {
      correct,
      incorrect,
      essay,
      totalScore: Number.isInteger(totalScore) ? totalScore : Number(totalScore.toFixed(1)),
      totalQuestions: answers.length,
    };
  }, [answers, examStudent]);

  // Filtered answers
  const filteredAnswers: StudentAnswerItem[] = useMemo(() => {
    if (filterType === "correct") {
      return answers.filter((a: StudentAnswerItem) => isItemCorrect(a));
    }
    if (filterType === "incorrect") {
      return answers.filter(
        (a: StudentAnswerItem) => !isItemCorrect(a) && a.question_type !== "essay"
      );
    }
    if (filterType === "essay") {
      return answers.filter((a: StudentAnswerItem) => a.question_type === "essay");
    }
    return answers;
  }, [answers, filterType]);

  const profile = examStudent?.profile || examStudent?.student;
  const displayName = profile?.name || studentName || "Siswa";

  const gradeMutation = useGradeEssayAnswer();
  const [essayScores, setEssayScores] = useState<Record<string, string>>({});
  const [gradingId, setGradingId] = useState<string | null>(null);

  const handleScoreChange = (answerId: string, value: string) => {
    setEssayScores((prev) => ({ ...prev, [answerId]: value }));
  };

  const handleSaveGrade = (item: StudentAnswerItem) => {
    const rawVal =
      essayScores[item.id] !== undefined
        ? essayScores[item.id]
        : String(item.score ?? "");
    const scoreNum = parseFloat(rawVal);
    const maxWeight = Number(item.weight) || 0;

    if (isNaN(scoreNum) || scoreNum < 0) {
      showErrorToast("Nilai harus berupa angka minimal 0");
      return;
    }

    if (scoreNum > maxWeight) {
      showErrorToast(`Nilai tidak boleh melebihi bobot soal (${maxWeight} poin)`);
      return;
    }

    setGradingId(item.id);
    gradeMutation.mutate(
      {
        answerId: item.id,
        score: scoreNum,
        isCorrect: scoreNum > 0,
      },
      {
        onSuccess: () => {
          showSuccessToast(
            `Nilai nomor ${item.question_number} berhasil disimpan (${scoreNum} poin)`
          );
        },
        onError: (err: unknown) => {
          const apiErr = err as { response?: { data?: { message?: string } }; message?: string };
          const msg =
            apiErr?.response?.data?.message ||
            apiErr?.message ||
            "Gagal menyimpan nilai";
          showErrorToast(msg);
        },
        onSettled: () => {
          setGradingId(null);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={STUDENT_ANSWERS_THEME.modalContainer}>
        <div className="flex-1 overflow-y-auto sm:overflow-hidden sm:flex sm:flex-col">
          {/* Modal Header & Student Summary Banner */}
          <StudentAnswersHeader
            displayName={displayName}
            examTitle={examStudent?.exam?.title}
            examStudent={examStudent}
            totalScore={stats.totalScore}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
            cooldownSeconds={cooldownSeconds}
            lastUpdated={lastUpdated}
          />

          {/* Filter Toolbar */}
          <StudentAnswersFilterToolbar
            filterType={filterType}
            onFilterChange={setFilterType}
            stats={stats}
            filteredCount={filteredAnswers.length}
            totalCount={answers.length}
          />

          {/* Scrollable Answers List */}
          <div className="p-3.5 sm:p-6 space-y-4 sm:space-y-5 sm:flex-1 sm:overflow-y-auto">
          {isLoading ? (
            <StudentAnswersLoadingSkeleton />
          ) : isError ? (
            <StudentAnswersErrorState
              onRetry={handleRefresh}
              isRetrying={isRefreshing}
              cooldownSeconds={cooldownSeconds}
            />
          ) : filteredAnswers.length === 0 ? (
            <StudentAnswersEmptyState />
          ) : (
            filteredAnswers.map((item: StudentAnswerItem) => {
              const eq =
                examQuestionsMap.get(item.question_id) ||
                examQuestionsMap.get(item.exam_question_id);
              const options = getOptionsForItem(item, eq);
              const isCorrect = isItemCorrect(item);
              const displayScore = getItemScore(item);

              return (
                <QuestionAnswerCard
                  key={item.id}
                  item={item}
                  eq={eq}
                  options={options}
                  isCorrect={isCorrect}
                  displayScore={displayScore}
                  essayScores={essayScores}
                  gradingId={gradingId}
                  isGradePending={gradeMutation.isPending}
                  onScoreChange={handleScoreChange}
                  onSaveGrade={handleSaveGrade}
                />
              );
            })
          )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className={STUDENT_ANSWERS_THEME.footer}>
          <button
            type="button"
            onClick={onClose}
            className={STUDENT_ANSWERS_THEME.closeButton}
          >
            Tutup
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
