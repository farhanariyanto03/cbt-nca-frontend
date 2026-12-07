export const CHOICE_OPTIONS = [
  { key: "option_1", label: "A", name: "Pilihan A", required: true },
  { key: "option_2", label: "B", name: "Pilihan B", required: true },
  { key: "option_3", label: "C", name: "Pilihan C (Opsional)", required: false },
  { key: "option_4", label: "D", name: "Pilihan D (Opsional)", required: false },
  { key: "option_5", label: "E", name: "Pilihan E (Opsional)", required: false },
] as const;

export type ChoiceOptionKey = (typeof CHOICE_OPTIONS)[number]["key"];

export function getFirstErrorMessage(err: unknown): string | null {
  if (!err) return null;
  if (typeof err === "string") return err;
  if (typeof err === "object" && err !== null) {
    const obj = err as Record<string, unknown>;
    if (typeof obj.message === "string" && obj.message) return obj.message;
    if (obj.root && typeof obj.root === "object" && obj.root !== null) {
      const rootObj = obj.root as Record<string, unknown>;
      if (typeof rootObj.message === "string" && rootObj.message) return rootObj.message;
    }
    if (Array.isArray(err)) {
      for (const item of err) {
        const msg = getFirstErrorMessage(item);
        if (msg) return msg;
      }
    }
    for (const key of Object.keys(obj)) {
      const msg = getFirstErrorMessage(obj[key]);
      if (msg) return msg;
    }
  }
  return null;
}

export const QUESTION_TYPE_META = {
  multiple_choice: {
    label: "Pilihan Ganda",
    shortLabel: "PG",
    dotColor: "bg-blue-500",
  },
  multiple_choice_complex: {
    label: "PG Kompleks",
    shortLabel: "PG Kompleks",
    dotColor: "bg-violet-500",
  },
  matrix: {
    label: "Benar - Salah",
    shortLabel: "B / S",
    dotColor: "bg-teal-500",
  },
  essay: {
    label: "Essay / Uraian",
    shortLabel: "Essay",
    dotColor: "bg-amber-500",
  },
} as const;

export type QuestionTypeMetaKey = keyof typeof QUESTION_TYPE_META;

