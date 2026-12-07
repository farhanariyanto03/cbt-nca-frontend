import { z } from "zod";

export const createLearningCategorieSchema = z.object({
  name: z
    .string()
    .min(1, "Nama Program wajib diisi")
    .max(255, "Nama Program maksimal 255 karakter"),
  description: z
    .string()
    .optional()
    .or(z.literal("")),
});

export const updateLearningCategorieSchema = createLearningCategorieSchema;

export type LearningCategorieFormValues = z.infer<typeof createLearningCategorieSchema>;
