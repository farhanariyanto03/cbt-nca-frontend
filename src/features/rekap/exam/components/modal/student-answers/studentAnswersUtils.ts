import type { StudentAnswerItem, StudentAnswerOption } from "../../../types/rekap-student-answer.types";
import type { ExamQuestionItem } from "@/features/operasional/exam/types/exam.type";

/**
 * Formats an ISO or DB date string into Indonesian locale date-time format.
 */
export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return dateStr;
  }
}

/**
 * Normalizes a string by stripping HTML tags, removing non-breaking spaces, and trimming.
 */
export function normalizeValue(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return "";
  return String(val)
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Parses an option key or label into a 1-indexed number (1 for option_1/A, 2 for option_2/B, etc.)
 */
export function toOptionIndex(val: string | number | null | undefined): number | null {
  if (val === null || val === undefined) return null;
  const s = String(val).trim().toLowerCase();
  if (!s) return null;

  const matchOpt = s.match(/^option_?([1-5])$/);
  if (matchOpt) return parseInt(matchOpt[1], 10);

  const matchOptAlpha = s.match(/^option_?([a-e])$/);
  if (matchOptAlpha) return matchOptAlpha[1].charCodeAt(0) - 96;

  if (/^[1-5]$/.test(s)) return parseInt(s, 10);
  if (/^[a-e]$/.test(s)) return s.charCodeAt(0) - 96;

  return null;
}

/**
 * Retrieves options array for an item with fallback to answer/question data
 */
export function getOptionsForItem(
  item: StudentAnswerItem,
  eqItem?: ExamQuestionItem
): StudentAnswerOption[] {
  if (item.options && Array.isArray(item.options) && item.options.length > 0) {
    return item.options;
  }
  const anyItem = item as any;
  const ans =
    eqItem?.question?.answer ||
    anyItem?.question?.answer ||
    anyItem?.answer;
  if (ans) {
    const opts: StudentAnswerOption[] = [];
    const keys = ["option_1", "option_2", "option_3", "option_4", "option_5"] as const;
    const labels = ["A", "B", "C", "D", "E"] as const;
    keys.forEach((k, idx) => {
      if (ans[k] !== null && ans[k] !== undefined && ans[k] !== "") {
        opts.push({
          key: k,
          label: labels[idx],
          text: String(ans[k]),
        });
      }
    });
    if (opts.length > 0) return opts;
  }
  return [];
}

/**
 * Checks if an option matches a given answer representation (key, label, index, or text).
 */
export function isOptionMatch(
  opt: StudentAnswerOption,
  ans: string | null | undefined
): boolean {
  if (!ans || !opt) return false;

  const rawAns = String(ans).trim();
  const lowerAns = rawAns.toLowerCase();
  const normAns = normalizeValue(rawAns);

  const rawKey = String(opt.key || "").trim();
  const lowerKey = rawKey.toLowerCase();

  const rawLabel = String(opt.label || "").trim();
  const lowerLabel = rawLabel.toLowerCase();

  const normText = normalizeValue(opt.text);

  // 1. Direct match with key (e.g. "option_2" === "option_2")
  if (lowerKey && lowerKey === lowerAns) return true;

  // 2. Direct match with label (e.g. "B" === "b")
  if (lowerLabel && lowerLabel === lowerAns) return true;

  // 3. Match "option_B" or "option_2" with label "B"
  if (lowerAns === `option_${lowerLabel}`) return true;
  if (lowerKey === `option_${lowerAns}`) return true;

  // 4. Index-based matching (e.g. option_2 vs 2 vs B)
  const optIdx = toOptionIndex(opt.key) ?? toOptionIndex(opt.label);
  const ansIdx = toOptionIndex(rawAns);
  if (optIdx !== null && ansIdx !== null && optIdx === ansIdx) return true;

  // 5. Normalized text comparison (stripping HTML and whitespace)
  if (normText && normAns && normText === normAns) return true;

  return false;
}

/**
 * Determines whether two answer values match either directly or through the available options.
 */
export function areAnswersMatching(
  ans1: string | null | undefined,
  ans2: string | null | undefined,
  options?: StudentAnswerOption[]
): boolean {
  if (!ans1 || !ans2) return false;

  const raw1 = String(ans1).trim();
  const raw2 = String(ans2).trim();

  // 1. Exact or case-insensitive match
  if (raw1.toLowerCase() === raw2.toLowerCase()) return true;

  // 2. Index-based match (e.g. "option_2" and "B" or "2")
  const idx1 = toOptionIndex(raw1);
  const idx2 = toOptionIndex(raw2);
  if (idx1 !== null && idx2 !== null && idx1 === idx2) return true;

  // 3. Normalized text match (strip HTML tags, whitespace)
  const norm1 = normalizeValue(raw1);
  const norm2 = normalizeValue(raw2);
  if (norm1 && norm2 && norm1 === norm2) return true;

  // 4. If options exist, check if both answers resolve to the same option
  if (options && options.length > 0) {
    const opt1 = options.find((o) => isOptionMatch(o, ans1));
    const opt2 = options.find((o) => isOptionMatch(o, ans2));
    if (opt1 && opt2) {
      if (
        opt1.key === opt2.key ||
        opt1.label === opt2.label ||
        normalizeValue(opt1.text) === normalizeValue(opt2.text)
      ) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Checks if a student's answer item is correct.
 */
export function isItemCorrect(item: StudentAnswerItem): boolean {
  // If backend explicitly marked true, it's correct
  if (item.is_correct === true) return true;

  // If essay, correct only if score > 0 or is_correct === true
  if (item.question_type === "essay") {
    return Number(item.score || 0) > 0;
  }

  // If multiple choice, student must have chosen an answer
  if (!item.selected_answer || !String(item.selected_answer).trim()) {
    return false;
  }

  // If correct_answer is available, compare them flexibly
  if (item.correct_answer && String(item.correct_answer).trim()) {
    const options = getOptionsForItem(item);
    return areAnswersMatching(item.selected_answer, item.correct_answer, options);
  }

  return false;
}

/**
 * Returns the score to display for an answer item.
 */
export function getItemScore(item: StudentAnswerItem): number {
  if (isItemCorrect(item)) {
    const s = Number(item.score);
    if (!isNaN(s) && s > 0) return s;
    const w = Number(item.weight);
    return !isNaN(w) && w > 0 ? w : 10;
  }
  const s = Number(item.score);
  return !isNaN(s) && s > 0 ? s : 0;
}

/**
 * Parses array values for PG Kompleks (selected answer and correct answer)
 */
export function parseComplexAnswerArrays(
  correctAnswer: any,
  selectedAnswer: any
): { correctArr: string[]; studentArr: string[] } {
  const parseArray = (val: any): string[] => {
    try {
      const parsed = typeof val === "string" ? JSON.parse(val) : val;
      return Array.isArray(parsed) ? parsed : [val || ""];
    } catch {
      return [val || ""];
    }
  };

  return {
    correctArr: parseArray(correctAnswer),
    studentArr: parseArray(selectedAnswer),
  };
}

/**
 * Parses matrix choices for Benar - Salah questions
 */
export function parseMatrixState(selectedAnswer: any): {
  sChoices: Record<string, string>;
  selectedRowId: string | null;
} {
  let sChoices: Record<string, string> = {};
  let selectedRowId: string | null = null;

  try {
    if (typeof selectedAnswer === "string") {
      const parsed = JSON.parse(selectedAnswer);
      if (typeof parsed === "object" && parsed !== null) {
        sChoices = parsed;
        if (parsed.selected_id) {
          selectedRowId = String(parsed.selected_id);
        } else {
          for (const [k, v] of Object.entries(parsed)) {
            if (String(v).toLowerCase() === "true" || v === true) {
              selectedRowId = String(k);
              break;
            }
          }
        }
      } else {
        selectedRowId = String(selectedAnswer);
      }
    } else if (selectedAnswer) {
      sChoices = selectedAnswer;
      selectedRowId = sChoices.selected_id || null;
    }
  } catch {
    selectedRowId = String(selectedAnswer || "");
  }

  return { sChoices, selectedRowId };
}
