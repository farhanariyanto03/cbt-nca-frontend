import type { Question } from "@/features/operasional/question-bank/types/question.types";

const DIFFICULTY_KEYWORDS: Record<string, string[]> = {
  easy: ["easy", "mudah"],
  medium: ["medium", "sedang"],
  hard: ["hard", "sulit"],
};

/**
 * Check if a question's difficulty matches the search query (supports English and Indonesian labels).
 */
export function matchesDifficultySearch(
  difficulty: string | undefined | null,
  query: string
): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const key = (difficulty || "medium").toLowerCase();
  const keywords = DIFFICULTY_KEYWORDS[key] || [key];
  return keywords.some((kw) => kw.includes(q));
}

/**
 * Check if a question matches the search query by content or difficulty.
 */
export function matchesQuestionSearch(question: Question, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const matchesText = question.question?.toLowerCase().includes(q) ?? false;
  const matchesDiff = matchesDifficultySearch(question.difficulty, q);
  return matchesText || matchesDiff;
}
