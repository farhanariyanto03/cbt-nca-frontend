import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useExam,
  useExamQuestions,
  useStudentExamSession,
  useSaveStudentAnswer,
  useFinishStudentExam,
} from "@/features/operasional/exam/hooks/useExams";
import { getExamById, MOCK_QUESTIONS } from "../data/studentDummyData";
import { mapExamToStudentExam } from "../utils/examAdapter";
import { examStorage } from "../utils/examStorage";
import type { StudentExam } from "../types/student.types";
import type {
  Exam,
  ExamQuestionItem,
  StudentExamSessionData,
} from "@/features/operasional/exam/types/exam.type";
import type { ProcessedQuestion } from "../types/room.types";
import usePageTitle from "@/hooks/usePageTitle";
import { useExamRoomSecurity } from "../hooks/useExamRoomSecurity";
import {
  ExamFinishedView,
  ExamHeaderBar,
  ExamQuestionView,
  ExamQuestionGrid,
  ExamSubmitModal,
  ExamReviewPreviewView,
  ExamFullscreenModal,
  ExamViolationModal,
  ExamBlurShield,
} from "../components/room";

interface RawExamWithSession extends Exam {
  started_at?: string;
  student_exam?: { started_at?: string };
  session?: { started_at?: string };
  attempt?: { started_at?: string };
}

/**
 * Mengambil waktu mulai pengerjaan ujian siswa (dari API, localStorage, atau start_time)
 */
function getExamStartTime(exam: StudentExam, rawExam?: Exam): Date {
  // 1. Cek waktu mulai sesi pengerjaan siswa dari API jika tersedia
  const sessionExam = rawExam as RawExamWithSession | undefined;
  const apiStartedAt =
    sessionExam?.started_at ||
    sessionExam?.student_exam?.started_at ||
    sessionExam?.session?.started_at ||
    sessionExam?.attempt?.started_at ||
    exam.startedAt;

  if (apiStartedAt) {
    const d = new Date(String(apiStartedAt).replace(" ", "T"));
    if (!isNaN(d.getTime())) return d;
  }

  // 2. Cek localStorage sesi mulai ujian ini
  const saved = examStorage.getStartTime(exam.id);
  if (saved) {
    const d = new Date(saved.replace(" ", "T"));
    if (!isNaN(d.getTime())) return d;
  }

  // 3. Cek jadwal start_time / startDate jika sudah lewat waktu mulainya
  const scheduleStart = rawExam?.start_time || exam.startDate;
  if (scheduleStart) {
    const d = new Date(String(scheduleStart).replace(" ", "T"));
    if (!isNaN(d.getTime()) && Date.now() >= d.getTime()) {
      examStorage.setStartTime(exam.id, scheduleStart);
      return d;
    }
  }

  // 4. Default: Catat waktu mulai saat pertama kali masuk ruangan ujian
  const now = new Date();
  examStorage.setStartTime(exam.id, now.toISOString());
  return now;
}

interface StudentExamRoomContentProps {
  exam: StudentExam;
  rawQuestions?: ExamQuestionItem[];
  rawExam?: Exam;
  sessionData?: StudentExamSessionData;
}

function parseRoomQuestions(
  sessionAnswers?: StudentExamSessionData["answers"],
  rawQuestions?: ExamQuestionItem[]
): ProcessedQuestion[] {
  if (sessionAnswers && sessionAnswers.length > 0) {
    return sessionAnswers.map((item) => ({
      id: item.id,
      number: item.question_number,
      questionType:
        (item.question_type as "multiple_choice" | "essay") ||
        "multiple_choice",
      weight: item.weight ?? 0,
      questionBankName: "Ujian CBT",
      questionHtml:
        item.question_text || `Pertanyaan nomor ${item.question_number}`,
      matrixData: (item as any).matrix_data || [],
      options: (item.options || []).map((opt) => ({
        key: opt.key || "option_1",
        label: opt.label || "A",
        textHtml: opt.text || "",
      })),
    }));
  }

  if (rawQuestions && Array.isArray(rawQuestions) && rawQuestions.length > 0) {
    return rawQuestions.map((item, idx) => {
      const q = item.question;
      const ans = q?.answer;
      const options: ProcessedQuestion["options"] = [];
      const optionKeys = [
        { key: "option_1", label: "A" },
        { key: "option_2", label: "B" },
        { key: "option_3", label: "C" },
        { key: "option_4", label: "D" },
        { key: "option_5", label: "E" },
      ] as const;

      optionKeys.forEach(({ key, label }) => {
        if (
          ans &&
          ans[key] !== null &&
          ans[key] !== undefined &&
          ans[key] !== ""
        ) {
          options.push({
            key,
            label,
            textHtml: String(ans[key]),
          });
        }
      });

      return {
        id: item.id || `question-${idx + 1}`,
        number: item.question_number ?? idx + 1,
        questionType:
          (q?.question_type as "multiple_choice" | "essay") ||
          "multiple_choice",
        weight: item.weight ?? 0,
        questionBankName: item.question_bank?.name,
        questionHtml: q?.question || `Pertanyaan nomor ${idx + 1}`,
        options,
        matrixData: (ans as any)?.matrix_data || [],
      };
    });
  }

  // Fallback data mock jika belum ada soal
  return MOCK_QUESTIONS.map((mock) => {
    const keys = [
      "option_1",
      "option_2",
      "option_3",
      "option_4",
      "option_5",
    ] as const;

    return {
      id: `mock-${mock.id}`,
      number: mock.number,
      questionType: "multiple_choice" as const,
      weight: 25,
      questionBankName: "Bank Soal Latihan",
      questionHtml: mock.questionText,
      options: mock.options.map((opt, i) => ({
        key: keys[i] || `option_${i + 1}`,
        label: opt.key || String.fromCharCode(65 + i),
        textHtml: opt.text,
      })),
    };
  });
}

function StudentExamRoomContent({
  exam,
  rawQuestions,
  rawExam,
  sessionData,
}: StudentExamRoomContentProps) {
  const navigate = useNavigate();
  const { mutate: saveAnswerMutate } = useSaveStudentAnswer();
  const { mutate: finishExamMutate, isPending: isSubmitting } = useFinishStudentExam();

  const sessionAnswers = sessionData?.answers;
  const questions: ProcessedQuestion[] = useMemo(
    () => parseRoomQuestions(sessionAnswers, rawQuestions),
    [sessionAnswers, rawQuestions]
  );

  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Inisialisasi jawaban yang tersimpan dari session
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (sessionData?.answers) {
      for (const ans of sessionData.answers) {
        if (ans.selected_answer) {
          initial[ans.id] = ans.selected_answer;
        } else if (ans.essay_answer) {
          initial[ans.id] = ans.essay_answer;
        }
      }
    }
    return initial;
  });

  // Inisialisasi status ragu-ragu dari session
  const [doubtfulMap, setDoubtfulMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (sessionData?.answers) {
      for (const ans of sessionData.answers) {
        if (ans.is_doubtful) {
          initial[ans.id] = true;
        }
      }
    }
    return initial;
  });

  // Ref penampung jawaban & activeIndex aktual untuk memastikan auto-save selalu mendapatkan data terbaru secara sinkron
  const userAnswersRef = useRef<Record<string, string>>(userAnswers);
  useEffect(() => {
    userAnswersRef.current = userAnswers;
  }, [userAnswers]);

  const activeIndexRef = useRef<number>(activeIndex);
  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const saveCurrentEssayIfAny = useCallback(() => {
    const currentQ = questions[activeIndexRef.current];
    if (currentQ && currentQ.questionType === "essay") {
      const text = userAnswersRef.current[currentQ.id];
      if (exam.id && text !== undefined) {
        saveAnswerMutate({
          examId: exam.id,
          payload: {
            exam_student_answer_id: currentQ.id,
            essay_answer: text,
          },
        });
      }
    }
  }, [questions, exam.id, saveAnswerMutate]);

  // Durasi ujian dalam menit
  const rawDuration =
    rawExam?.duration !== null && rawExam?.duration !== undefined
      ? Number(rawExam.duration)
      : Number(exam.durationMinutes);
  const durationMinutes =
    !isNaN(rawDuration) && rawDuration > 0 ? rawDuration : 60;
  const totalDurationSeconds = durationMinutes * 60;

  // Hitung sisa waktu aktual (mengutamakan remaining_seconds dari server jika ada)
  const computeRemainingSeconds = useCallback(() => {
    if (
      sessionData?.remaining_seconds !== undefined &&
      sessionData?.remaining_seconds !== null
    ) {
      if (sessionData.started_at) {
        const startMs = new Date(
          String(sessionData.started_at).replace(" ", "T")
        ).getTime();
        if (!isNaN(startMs)) {
          const durationMs = durationMinutes * 60 * 1000;
          let endMs = startMs + durationMs;
          const finishTimeStr = rawExam?.finish_time || exam.endDate;
          if (finishTimeStr) {
            const finishMs = new Date(
              String(finishTimeStr).replace(" ", "T")
            ).getTime();
            if (!isNaN(finishMs) && finishMs > startMs) {
              endMs = Math.min(endMs, finishMs);
            }
          }
          const diffSec = Math.floor((endMs - Date.now()) / 1000);
          return Math.max(0, diffSec);
        }
      }
      return Math.max(0, sessionData.remaining_seconds);
    }

    const startTime = getExamStartTime(exam, rawExam);
    const startMs = startTime.getTime();
    const durationMs = durationMinutes * 60 * 1000;
    let endMs = startMs + durationMs;

    const finishTimeStr = rawExam?.finish_time || exam.endDate;
    if (finishTimeStr) {
      const finishMs = new Date(
        String(finishTimeStr).replace(" ", "T")
      ).getTime();
      if (!isNaN(finishMs) && finishMs > startMs) {
        endMs = Math.min(endMs, finishMs);
      }
    }

    const nowMs = Date.now();
    const diffSec = Math.floor((endMs - nowMs) / 1000);
    return Math.max(0, diffSec);
  }, [sessionData, durationMinutes, rawExam, exam]);

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    computeRemainingSeconds()
  );
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [isFinished, setIsFinished] = useState(
    () => computeRemainingSeconds() <= 0
  );

  const executeFinishExamRef = useRef<() => void>(() => {});

  // Hook keamanan ruang ujian (Fullscreen, Anti-Tab-Switch, Anti-Screenshot Blur, Anti-DevTools)
  const security = useExamRoomSecurity({
    isActive: !isFinished,
    maxViolations: 3,
    onMaxViolationsExceeded: () => {
      executeFinishExamRef.current();
    },
  });

  // Ref untuk memastikan API finish hanya di-hit 1 kali saat auto-submit
  const hasFinishedMutatedRef = useRef(false);
  const questionSectionRef = useRef<HTMLDivElement>(null);

  const scrollToQuestionCard = useCallback(() => {
    if (typeof window === "undefined") return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    requestAnimationFrame(() => {
      questionSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  const executeFinishExam = useCallback(() => {
    if (hasFinishedMutatedRef.current) return;
    hasFinishedMutatedRef.current = true;

    saveCurrentEssayIfAny();
    examStorage.removeStartTime(exam.id);
    security.exitFullscreen();
    setIsFinished(true);

    if (exam.id) {
      finishExamMutate(exam.id, {
        onSuccess: () => {
          setIsFinished(true);
        },
        onError: () => {
          setIsFinished(true);
        },
      });
    }
  }, [exam.id, finishExamMutate, saveCurrentEssayIfAny, security]);

  useEffect(() => {
    executeFinishExamRef.current = executeFinishExam;
  }, [executeFinishExam]);

  // Timer countdown setiap detik, dihitung berdasarkan selisih waktu aktual (tahan refresh)
  useEffect(() => {
    if (isFinished) return;

    const interval = setInterval(() => {
      const remaining = computeRemainingSeconds();
      if (remaining <= 0) {
        clearInterval(interval);
        setSecondsLeft(0);
        executeFinishExam();
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [computeRemainingSeconds, isFinished, executeFinishExam]);

  // Jika saat halaman dimuat waktu sudah habis, otomatis panggil API finish
  useEffect(() => {
    if (computeRemainingSeconds() <= 0 && !hasFinishedMutatedRef.current) {
      executeFinishExam();
    }
  }, [computeRemainingSeconds, executeFinishExam]);

  // Indikator waktu kritis (warning pulse merah)
  const isUrgent =
    totalDurationSeconds > 300
      ? secondsLeft <= 300
      : secondsLeft <= Math.max(10, Math.floor(totalDurationSeconds * 0.25));

  // Safe active question reference
  const activeQuestion = questions[activeIndex] || questions[0];
  const currentAnswer = activeQuestion
    ? userAnswers[activeQuestion.id] || ""
    : "";
  const isActiveDoubtful = activeQuestion
    ? Boolean(doubtfulMap[activeQuestion.id])
    : false;

  const handleSelectOption = (questionId: string, optionKey: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));

    if (exam.id) {
      saveAnswerMutate({
        examId: exam.id,
        payload: {
          exam_student_answer_id: questionId,
          selected_answer: optionKey,
        },
      });
    }
  };

  const handleEssayChange = (questionId: string, text: string) => {
    userAnswersRef.current[questionId] = text;
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const handleEssayBlur = (questionId: string) => {
    const text = userAnswersRef.current[questionId] ?? userAnswers[questionId];
    if (exam.id && text !== undefined) {
      saveAnswerMutate({
        examId: exam.id,
        payload: {
          exam_student_answer_id: questionId,
          essay_answer: text,
        },
      });
    }
  };

  const handleToggleDoubtful = (questionId: string) => {
    const nextVal = !doubtfulMap[questionId];
    setDoubtfulMap((prev) => ({
      ...prev,
      [questionId]: nextVal,
    }));

    if (exam.id) {
      saveAnswerMutate({
        examId: exam.id,
        payload: {
          exam_student_answer_id: questionId,
          is_doubtful: nextVal,
        },
      });
    }
  };

  const answeredCount = useMemo(() => {
    return questions.filter((q) => {
      const ans = userAnswers[q.id];
      if (ans === undefined || ans === null) return false;
      if (q.questionType === "essay") {
        const text = ans.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
        return text.length > 0 || ans.includes("<img") || ans.includes("<table");
      }
      return ans.trim() !== "";
    }).length;
  }, [questions, userAnswers]);

  const doubtfulCount = useMemo(() => {
    return questions.filter((q) => Boolean(doubtfulMap[q.id])).length;
  }, [questions, doubtfulMap]);

  const remainingCount = questions.length - answeredCount;

  const handleFinalFinish = () => {
    if (doubtfulCount > 0) return;
    executeFinishExam();
  };

  const handleConfirmSubmit = () => {
    if (doubtfulCount > 0) return;
    setShowFinishConfirm(false);
    handleFinalFinish();
  };

  const goPrev = () => {
    saveCurrentEssayIfAny();
    setActiveIndex((prev) => Math.max(0, prev - 1));
    scrollToQuestionCard();
  };

  const goNext = () => {
    saveCurrentEssayIfAny();
    setActiveIndex((prev) => Math.min(questions.length - 1, prev + 1));
    scrollToQuestionCard();
  };

  const handleSelectIndex = (idx: number) => {
    saveCurrentEssayIfAny();
    setActiveIndex(idx);
    scrollToQuestionCard();
  };

  const handleGoToPreview = () => {
    saveCurrentEssayIfAny();
    setIsPreviewMode(true);
  };

  const formatTimer = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}:${String(seconds).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  // 1. Tampilan ketika ujian selesai secara permanen
  if (isFinished) {
    const modulId = rawExam?.modul_id || exam.modulId;
    return (
      <ExamFinishedView
        examTitle={exam.title}
        subject={exam.subject}
        modulTitle={exam.modulTitle}
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        remainingCount={remainingCount}
        doubtfulCount={doubtfulCount}
        onBackToDetail={() => {
          if (modulId && exam.id) {
            navigate(`/student/modul/${modulId}/exam/${exam.id}`);
          } else if (modulId) {
            navigate(`/student/modul/${modulId}`);
          } else {
            navigate("/student/dashboard");
          }
        }}
        onBackToDashboard={() => navigate("/student/dashboard")}
      />
    );
  }

  // 2. Tampilan Pratinjau (Preview) lembar jawaban sebelum submit final
  if (isPreviewMode) {
    return (
      <div className="relative select-none">
        {/* Pelindung Layar Buram saat Window Kehilangan Fokus (Anti-Screenshot) */}
        <ExamBlurShield
          isBlurred={!security.isWindowFocused && !security.showFullscreenPrompt}
          isScreenshotAttempted={security.isScreenshotAttempted}
        />

        {/* Modal Wajib Fullscreen */}
        <ExamFullscreenModal
          isOpen={security.showFullscreenPrompt}
          onEnterFullscreen={security.enterFullscreen}
          examTitle={exam.title}
        />

        {/* Modal Peringatan Pelanggaran Pindah Tab */}
        <ExamViolationModal
          isOpen={security.showViolationAlert && !security.showFullscreenPrompt}
          violationCount={security.violationCount}
          maxViolations={security.maxViolations}
          reason={security.violationReason}
          onDismiss={security.dismissViolationAlert}
        />

        <ExamReviewPreviewView
          examTitle={exam.title}
          modulTitle={exam.modulTitle}
          questions={questions}
          userAnswers={userAnswers}
          doubtfulMap={doubtfulMap}
          secondsLeft={secondsLeft}
          isUrgent={isUrgent}
          formatTimer={formatTimer}
          answeredCount={answeredCount}
          doubtfulCount={doubtfulCount}
          remainingCount={remainingCount}
          isSubmitting={isSubmitting}
          onJumpToQuestion={(idx) => {
            setActiveIndex(idx);
            setIsPreviewMode(false);
          }}
          onBackToRoom={() => setIsPreviewMode(false)}
          onSubmitExam={() => setShowFinishConfirm(true)}
        />

        {/* Modal konfirmasi final saat mengumpulkan dari halaman pratinjau */}
        <ExamSubmitModal
          isOpen={showFinishConfirm}
          onClose={() => setShowFinishConfirm(false)}
          onConfirm={handleConfirmSubmit}
          totalQuestions={questions.length}
          answeredCount={answeredCount}
          doubtfulCount={doubtfulCount}
          remainingCount={remainingCount}
        />
      </div>
    );
  }

  return (
    <div className="relative select-none space-y-6 pb-12">
      {/* Pelindung Layar Buram saat Window Kehilangan Fokus (Anti-Screenshot) */}
      <ExamBlurShield
        isBlurred={!security.isWindowFocused && !security.showFullscreenPrompt}
        isScreenshotAttempted={security.isScreenshotAttempted}
      />

      {/* Modal Wajib Fullscreen */}
      <ExamFullscreenModal
        isOpen={security.showFullscreenPrompt}
        onEnterFullscreen={security.enterFullscreen}
        examTitle={exam.title}
      />

      {/* Modal Peringatan Pelanggaran Pindah Tab */}
      <ExamViolationModal
        isOpen={security.showViolationAlert && !security.showFullscreenPrompt}
        violationCount={security.violationCount}
        maxViolations={security.maxViolations}
        reason={security.violationReason}
        onDismiss={security.dismissViolationAlert}
      />

      {/* Top Exam Header Banner */}
      <ExamHeaderBar
        examTitle={exam.title}
        modulTitle={exam.modulTitle}
        totalQuestions={questions.length}
        secondsLeft={secondsLeft}
        isUrgent={isUrgent}
        onFinishClick={handleGoToPreview}
        formatTimer={formatTimer}
        violationCount={security.violationCount}
        maxViolations={security.maxViolations}
        isFullscreen={security.isFullscreen}
        onToggleFullscreen={security.enterFullscreen}
      />

      {/* Main Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column: Question Area (8 cols) */}
        <div
          ref={questionSectionRef}
          style={{ overflowAnchor: "none" }}
          className="lg:col-span-8 min-w-0 space-y-4 scroll-mt-4"
        >
          {activeQuestion && (
            <ExamQuestionView
              activeQuestion={activeQuestion}
              activeIndex={activeIndex}
              totalQuestions={questions.length}
              currentAnswer={currentAnswer}
              isActiveDoubtful={isActiveDoubtful}
              onSelectOption={handleSelectOption}
              onEssayChange={handleEssayChange}
              onEssayBlur={handleEssayBlur}
              onToggleDoubtful={handleToggleDoubtful}
              onPrev={goPrev}
              onNext={goNext}
              onFinish={handleGoToPreview}
            />
          )}
        </div>

        {/* Right Column: Question Numbers Grid & Stats (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-4 space-y-4">
          <ExamQuestionGrid
            questions={questions}
            activeIndex={activeIndex}
            userAnswers={userAnswers}
            doubtfulMap={doubtfulMap}
            answeredCount={answeredCount}
            doubtfulCount={doubtfulCount}
            remainingCount={remainingCount}
            onSelectIndex={handleSelectIndex}
          />
        </div>
      </div>

      {/* Confirm Submit Modal */}
      <ExamSubmitModal
        isOpen={showFinishConfirm}
        onClose={() => setShowFinishConfirm(false)}
        onConfirm={handleConfirmSubmit}
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        doubtfulCount={doubtfulCount}
        remainingCount={remainingCount}
      />
    </div>
  );
}

export function StudentExamRoomPage() {
  usePageTitle("Ruang Ujian");
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const { data: examResponse, isLoading: isLoadingExam } = useExam(examId);
  const { data: sessionResponse, isLoading: isLoadingSession } =
    useStudentExamSession(examId);
  const { data: questionsResponse } =
    useExamQuestions(
      sessionResponse?.data?.answers?.length ? null : examId
    );

  const sessionData = sessionResponse?.data;
  const rawExam = sessionData?.exam || examResponse?.data;

  const exam = useMemo(() => {
    if (rawExam) {
      return mapExamToStudentExam(rawExam);
    }
    return examId ? getExamById(examId) : undefined;
  }, [rawExam, examId]);

  if (isLoadingSession || (isLoadingExam && !sessionData)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Sinkronisasi sesi ujian...
          </p>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="mx-auto max-w-4xl py-20 text-center">
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Sesi ujian tidak valid atau telah berakhir
        </p>
        <button
          onClick={() => navigate("/student/dashboard")}
          className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  return (
    <StudentExamRoomContent
      key={`${exam.id}-${sessionData?.answers?.length || 0}`}
      exam={exam}
      rawExam={rawExam}
      rawQuestions={questionsResponse?.data}
      sessionData={sessionData}
    />
  );
}

export default StudentExamRoomPage;
