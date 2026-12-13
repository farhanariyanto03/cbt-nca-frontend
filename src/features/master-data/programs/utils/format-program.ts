import type { Program } from "../types/program.type";

export function formatProgramLabel(
  program?: Pick<Program, "name" | "learning_category"> | null
): string {
  if (!program) return "";
  const categoryName = program.learning_category?.name;
  return categoryName ? `${program.name} - ${categoryName}` : program.name;
}
