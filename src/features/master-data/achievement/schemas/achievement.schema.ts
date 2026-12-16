import { z } from "zod";

export const achievementSchema = z.object({
  name: z
    .string()
    .min(1, "Nama wajib diisi")
    .max(255, "Nama maksimal 255 karakter"),
  title: z
    .string()
    .min(1, "Judul prestasi wajib diisi")
    .max(255, "Judul prestasi maksimal 255 karakter"),
  description: z.string().optional().nullable(),
  location: z
    .string()
    .max(255, "Lokasi maksimal 255 karakter")
    .optional()
    .nullable(),
  achievement_date: z.string().optional().nullable(),
  status: z.enum(["active", "inactive"]),
});

export type AchievementFormValues = z.infer<typeof achievementSchema>;
