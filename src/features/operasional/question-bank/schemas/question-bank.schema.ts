import { z } from "zod";

export const createQuestionBankSchema = z.object({
  modul_id: z.string().min(1, "Modul wajib dipilih"),
  name: z
    .string()
    .min(1, "Nama Bank Soal wajib diisi")
    .max(255, "Nama Bank Soal maksimal 255 karakter"),
  status: z.enum(["draft", "public"]).optional(),
});

export const updateQuestionBankSchema = createQuestionBankSchema;

export type QuestionBankFormValues = z.infer<typeof createQuestionBankSchema>;
