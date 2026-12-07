import { z } from "zod";

export const examFormSchema = z
  .object({
    modul_id: z.string().min(1, "Modul wajib dipilih"),
    title: z
      .string()
      .min(1, "Judul ujian wajib diisi")
      .max(255, "Judul ujian maksimal 255 karakter"),
    duration: z
      .number({ message: "Durasi ujian wajib diisi" })
      .int("Durasi harus bilangan bulat")
      .min(1, "Durasi minimal 1 menit")
      .max(1440, "Durasi maksimal 1440 menit (24 jam)"),
    start_time: z.string().min(1, "Waktu mulai wajib diisi"),
    finish_time: z.string().min(1, "Waktu selesai wajib diisi"),
    description: z.string().optional().or(z.literal("")),
    token_exam: z.boolean(),
    random_question: z.boolean(),
    random_option: z.boolean(),
    show_result: z.boolean(),
    show_discussion: z.boolean(),
    show_leaderboard: z.boolean(),
    status: z.enum(["draft", "published"]),
  })
  .refine(
    (data) => {
      if (!data.start_time || !data.finish_time) return true;
      const start = new Date(data.start_time.includes("T") ? data.start_time : data.start_time.replace(" ", "T")).getTime();
      const finish = new Date(data.finish_time.includes("T") ? data.finish_time : data.finish_time.replace(" ", "T")).getTime();
      if (isNaN(start) || isNaN(finish)) return true;
      return finish > start;
    },
    {
      message: "Waktu selesai harus lebih lambat dari waktu mulai",
      path: ["finish_time"],
    }
  );

export const createExamSchema = examFormSchema;
export const updateExamSchema = examFormSchema;

export type ExamFormValues = z.infer<typeof examFormSchema>;
