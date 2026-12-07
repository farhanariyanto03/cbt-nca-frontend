import { z } from "zod";

export const matrixRowSchema = z.object({
  id: z.union([z.string(), z.number()]),
  statement: z.string().nullable().optional(),
  correct: z.string().nullable().optional(),
});

export const answerSchema = z.object({
  option_1: z.string().nullable().optional(),
  option_2: z.string().nullable().optional(),
  option_3: z.string().nullable().optional(),
  option_4: z.string().nullable().optional(),
  option_5: z.string().nullable().optional(),
  correct_answer: z.any().nullable().optional(),
  correct_answers: z.array(z.string()).optional(),
  essay: z.string().nullable().optional(),
  matrix_data: z.array(matrixRowSchema).nullable().optional(),
});

export function isOptionEmpty(val?: string | null): boolean {
  if (!val) return true;
  if (
    val.includes("<img") ||
    val.includes("<iframe") ||
    val.includes("<svg") ||
    val.includes("<math") ||
    val.includes("<audio") ||
    val.includes("<video")
  ) {
    return false;
  }
  const stripped = val
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim();
  return stripped.length === 0;
}

const OPTION_LABEL_MAP: Record<string, string> = {
  option_1: "A",
  option_2: "B",
  option_3: "C",
  option_4: "D",
  option_5: "E",
};

export const normalizeOptionKey = (
  k: string
): "option_1" | "option_2" | "option_3" | "option_4" | "option_5" | null => {
  if (k === "option_1" || k === "A" || k === "a" || k === "1" || k === "0") return "option_1";
  if (k === "option_2" || k === "B" || k === "b" || k === "2") return "option_2";
  if (k === "option_3" || k === "C" || k === "c" || k === "3") return "option_3";
  if (k === "option_4" || k === "D" || k === "d" || k === "4") return "option_4";
  if (k === "option_5" || k === "E" || k === "e" || k === "5") return "option_5";
  return null;
};

export const questionSchema = z
  .object({
    question_bank_id: z.string().min(1, "ID Bank Soal wajib diisi"),
    question_type: z.enum(["multiple_choice", "essay", "multiple_choice_complex", "matrix"], {
      message: "Tipe soal wajib dipilih",
    }),
    difficulty: z.enum(["easy", "medium", "hard"]),
    question: z
      .string()
      .min(1, "Pertanyaan wajib diisi")
      .refine((val) => !isOptionEmpty(val), {
        message: "Pertanyaan wajib diisi",
      }),
    discussion: z.string().nullable().optional(),
    answer: answerSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.question_type === "multiple_choice") {
      if (isOptionEmpty(data.answer?.option_1)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilihan A wajib diisi",
          path: ["answer", "option_1"],
        });
      }
      if (isOptionEmpty(data.answer?.option_2)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilihan B wajib diisi",
          path: ["answer", "option_2"],
        });
      }
      if (!data.answer?.correct_answer || String(data.answer.correct_answer).trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilih salah satu kunci jawaban yang benar",
          path: ["answer", "correct_answer"],
        });
      } else {
        const correctKey = normalizeOptionKey(String(data.answer.correct_answer));
        if (!correctKey) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Kunci jawaban tidak valid",
            path: ["answer", "correct_answer"],
          });
        } else {
          const val = data.answer?.[correctKey];
          if (isOptionEmpty(val)) {
            const letter = OPTION_LABEL_MAP[correctKey] || correctKey;
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Pilihan ${letter} dipilih sebagai kunci jawaban tetapi belum diisi`,
              path: ["answer", correctKey],
            });
          }
        }
      }
    } else if (data.question_type === "multiple_choice_complex") {
      if (isOptionEmpty(data.answer?.option_1)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilihan A wajib diisi",
          path: ["answer", "option_1"],
        });
      }
      if (isOptionEmpty(data.answer?.option_2)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilihan B wajib diisi",
          path: ["answer", "option_2"],
        });
      }

      const rawCorrect = data.answer?.correct_answers || data.answer?.correct_answer;
      let correctArr: string[] = [];
      if (Array.isArray(rawCorrect)) {
        correctArr = rawCorrect;
      } else if (typeof rawCorrect === "string" && rawCorrect.trim() !== "") {
        try {
          const parsed = JSON.parse(rawCorrect);
          correctArr = Array.isArray(parsed) ? parsed : [rawCorrect];
        } catch {
          correctArr = rawCorrect.split(",").map((s) => s.trim()).filter(Boolean);
        }
      }

      const normalizedCorrectArr: ("option_1" | "option_2" | "option_3" | "option_4" | "option_5")[] = [];
      for (const k of correctArr) {
        const norm = normalizeOptionKey(String(k));
        if (norm && !normalizedCorrectArr.includes(norm)) {
          normalizedCorrectArr.push(norm);
        }
      }

      if (normalizedCorrectArr.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Pilih minimal satu kunci jawaban yang benar",
          path: ["answer", "correct_answer"],
        });
      } else {
        for (const optKey of normalizedCorrectArr) {
          const val = data.answer?.[optKey];
          if (isOptionEmpty(val)) {
            const letter = OPTION_LABEL_MAP[optKey] || optKey;
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Pilihan ${letter} dipilih sebagai kunci jawaban tetapi belum diisi`,
              path: ["answer", optKey],
            });
          }
        }
      }
    } else if (data.question_type === "matrix") {
      const rows = data.answer?.matrix_data || [];
      if (rows.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Harus memiliki 2 opsi jawaban Benar - Salah",
          path: ["answer", "matrix_data"],
        });
      } else {
        rows.forEach((row, idx) => {
          if (!row.statement || row.statement.trim() === "") {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Opsi baris ke-${idx + 1} wajib diisi`,
              path: ["answer", "matrix_data", idx, "statement"],
            });
          }
        });
        const hasCorrect = rows.some(
          (r) => String(r.correct || "").toLowerCase() === "true" || r.correct === "benar"
        );
        if (!hasCorrect) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Pilih salah satu opsi sebagai kunci jawaban benar",
            path: ["answer", "matrix_data"],
          });
        }
      }
    }
  });

export type QuestionFormValues = z.infer<typeof questionSchema>;
