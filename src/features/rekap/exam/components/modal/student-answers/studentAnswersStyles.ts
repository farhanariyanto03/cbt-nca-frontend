/**
 * Centralized styles, color classes, and theme helpers for StudentAnswersModal.
 */

export const STUDENT_ANSWERS_THEME = {
  // Modal container & dialog
  modalContainer:
    "w-[96vw] sm:max-w-5xl md:max-w-6xl lg:max-w-7xl h-[92dvh] max-h-[95dvh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl",
  header:
    "p-3.5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30",
  headerIconBox:
    "flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50 mt-0.5",
  footer:
    "p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end",
  closeButton:
    "rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 px-5 py-2 sm:py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer",
} as const;

/**
 * Styling for exam status badge (Selesai, Sedang Mengerjakan, Belum Mulai)
 */
export function getExamStatusBadge(status?: string | null, finishedAt?: string | null, startedAt?: string | null) {
  const st = (status || "").toLowerCase();
  const isCompleted = st === "completed" || st === "finished" || Boolean(finishedAt);
  const isInProgress = !isCompleted && (st === "in_progress" || st === "ongoing" || Boolean(startedAt));

  if (isCompleted) {
    return {
      label: "Selesai",
      className:
        "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800",
    };
  }
  if (isInProgress) {
    return {
      label: "Sedang Mengerjakan",
      className:
        "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800",
    };
  }
  return {
    label: "Belum Mulai",
    className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  };
}

/**
 * Styling for filter tabs (All, Correct, Incorrect, Essay)
 */
export const FILTER_BUTTON_STYLES = {
  all: {
    active: "bg-blue-600 text-white shadow-xs",
    inactive:
      "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700",
  },
  correct: {
    active: "bg-emerald-600 text-white shadow-xs",
    inactive:
      "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100",
  },
  incorrect: {
    active: "bg-red-600 text-white shadow-xs",
    inactive:
      "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 hover:bg-red-100",
  },
  essay: {
    active: "bg-purple-600 text-white shadow-xs",
    inactive:
      "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 hover:bg-purple-100",
  },
} as const;

/**
 * Question card outer border & background
 */
export function getQuestionCardStatusClass(isCorrect: boolean, isWrong: boolean): string {
  if (isCorrect) {
    return "border-emerald-200 dark:border-emerald-900/50 bg-white dark:bg-slate-900 shadow-xs";
  }
  if (isWrong) {
    return "border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 shadow-xs";
  }
  return "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs";
}

/**
 * Question score & correctness status pill classes
 */
export function getScorePillClass(
  isCorrect: boolean,
  displayScore: number,
  isUnanswered: boolean,
  isEssay: boolean
): string {
  if (isEssay) {
    return "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300";
  }
  if (isCorrect) {
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  }
  if (displayScore > 0) {
    return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  }
  if (isUnanswered) {
    return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
  return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
}

/**
 * Option item container and badge color styles
 */
export function getOptionItemStyles(
  isStudentPick: boolean,
  isActualCorrect: boolean,
  options?: { isMatrix?: boolean }
) {
  const isMatrix = options?.isMatrix ?? false;

  if (isActualCorrect && isStudentPick) {
    return {
      container: isMatrix
        ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-medium ring-1 ring-emerald-500/20"
        : "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-medium",
      badge: "bg-emerald-600 text-white",
    };
  }

  if (isActualCorrect && !isStudentPick) {
    return {
      container:
        "border-emerald-400 border-dashed bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300",
      badge: "bg-emerald-600 text-white",
    };
  }

  if (isStudentPick && !isActualCorrect) {
    return {
      container:
        "border-red-400 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-medium",
      badge: "bg-red-600 text-white",
    };
  }

  return {
    container: isMatrix
      ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-slate-700 dark:text-slate-300",
    badge: isMatrix
      ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300",
  };
}

/**
 * Answer pill badges (Jawaban Siswa & Kunci Jawaban)
 */
export const ANSWER_BADGE_STYLES = {
  studentPickCorrect:
    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-semibold bg-emerald-200/80 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  studentPickIncorrect:
    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-semibold bg-red-200/80 text-red-800 dark:bg-red-900 dark:text-red-200",
  answerKey:
    "inline-flex items-center gap-1 rounded-md bg-emerald-600 text-white px-2 py-0.5 text-[10.5px] font-semibold",
} as const;

/**
 * Grading panel styles (for PG Kompleks and Essay)
 */
export const GRADING_PANEL_STYLES = {
  container:
    "rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-4",
  icon: "h-4 w-4 text-indigo-600 dark:text-indigo-400",
  title: "text-xs font-bold text-slate-900 dark:text-slate-100",
  description: "text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5",
  highlightText: "text-indigo-600 dark:text-indigo-400",
  inputWrapper:
    "flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-xs focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500",
  input:
    "w-16 text-sm font-bold text-slate-900 dark:text-slate-100 outline-none bg-transparent",
  saveButton:
    "inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-semibold shadow-xs shadow-indigo-600/20 transition active:scale-[0.98] cursor-pointer disabled:opacity-50",
} as const;

/**
 * Discussion box styles
 */
export const DISCUSSION_BOX_STYLES = {
  container:
    "mt-4 rounded-xl border border-blue-100 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/30 p-3.5 text-xs",
  header:
    "flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold mb-1",
  prose:
    "prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 text-xs leading-relaxed",
} as const;
