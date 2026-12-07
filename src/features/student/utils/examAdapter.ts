import type { Exam } from "@/features/operasional/exam/types/exam.type";
import type { StudentExam, ExamStatus } from "../types/student.types";

/**
 * Determines the exam status from an Exam API object
 */
export function resolveExamStatus(exam: Partial<Exam>): ExamStatus {
  const now = new Date();
  const start = exam.start_time ? new Date(exam.start_time) : null;
  const finish = exam.finish_time ? new Date(exam.finish_time) : null;

  if (exam.status && typeof exam.status === "string") {
    const s = exam.status.toLowerCase();
    if (s === "draft" || s === "inactive" || s === "locked" || s === "archived") {
      return "locked";
    }
    if (s === "completed" || s === "selesai") {
      return "completed";
    }
    if (s === "ongoing" || s === "active_session") {
      return "ongoing";
    }
  }

  // Time-based check
  if (finish && !isNaN(finish.getTime()) && now > finish) {
    return "expired";
  }
  if (start && !isNaN(start.getTime()) && now < start) {
    return "locked";
  }

  return "available";
}

/**
 * Maps an Exam API response object to StudentExam format for UI display
 */
export function mapExamToStudentExam(
  exam: Exam,
  modulName?: string,
  programName?: string
): StudentExam {
  const mySession = exam.my_student_session;
  const now = new Date();
  const finish = exam.finish_time ? new Date(exam.finish_time) : null;
  const isTimeExpired = finish !== null && !isNaN(finish.getTime()) && now > finish;

  let status: ExamStatus;
  if (mySession?.status === "completed") {
    status = "completed";
  } else if (mySession?.status === "ongoing") {
    status = isTimeExpired ? "expired" : "ongoing";
  } else if (isTimeExpired) {
    status = "expired";
  } else {
    status = resolveExamStatus(exam);
  }

  const parsedDuration =
    exam.duration !== null && exam.duration !== undefined
      ? Number(exam.duration)
      : NaN;
  const durationMinutes =
    !isNaN(parsedDuration) && parsedDuration > 0
      ? parsedDuration
      : 60;

  const showResult = Boolean(exam.show_result);
  const showDiscussion = Boolean(exam.show_discussion);
  const showLeaderboard = Boolean(exam.show_leaderboard ?? exam.show_result);
  const score =
    mySession?.score !== null && mySession?.score !== undefined
      ? Number(mySession.score)
      : undefined;

  return {
    id: exam.id,
    modulId: exam.modul_id || "",
    modulTitle: exam.modul?.name || modulName || "Modul Mata Pelajaran",
    title: exam.title || "Ujian",
    subject:
      exam.program?.name ||
      programName ||
      exam.modul?.name ||
      modulName ||
      "Mata Pelajaran",
    description:
      exam.description ||
      "Ujian evaluasi pembelajaran dan latihan soal CBT NATEXA.",
    durationMinutes,
    totalQuestions:
      exam.exam_questions_count ?? (exam.exam_questions?.length ?? 0),
    passingScore: 75,
    startDate: exam.start_time || new Date().toISOString(),
    endDate:
      exam.finish_time || new Date(Date.now() + 86400000 * 7).toISOString(),
    status,
    score,
    showResult,
    showDiscussion,
    showLeaderboard,
    myStudentSession: mySession,
    startedAt: mySession?.started_at || undefined,
    timeLeftMinutes:
      status === "ongoing" ? Math.floor(durationMinutes * 0.6) : undefined,
    tokenRequired: Boolean(
      exam.token_required === true ||
      exam.token_required === 1 ||
      exam.token_required === "1" ||
      exam.token_required === "true" ||
      (exam.token_exam !== null &&
        exam.token_exam !== undefined &&
        exam.token_exam !== false &&
        exam.token_exam !== "")
    ),
    token: typeof exam.token_exam === "string" ? exam.token_exam : undefined,
    maxAttempts: 1,
    attemptCount: mySession ? 1 : 0,
    rules: [
      "Dilarang membuka tab atau browser lain selama ujian berlangsung.",
      "Kamera pengawas harus tetap aktif jika sistem memerlukan proctoring.",
      "Ujian akan otomatis tersubmit ketika durasi habis.",
    ],
    instructions: [
      "Bacalah setiap butir soal dengan cermat sebelum memilih jawaban.",
      "Gunakan tombol nomor soal di sebelah kanan untuk berpindah soal dengan cepat.",
      "Gunakan tombol 'Ragu-ragu' jika Anda belum yakin dengan jawaban yang dipilih.",
    ],
  };
}
