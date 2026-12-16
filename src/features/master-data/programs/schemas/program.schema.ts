import { z } from "zod";

export const createProgramSchema = z.object({
  learning_category_id: z
    .string()
    .min(1, "Kategori Program wajib dipilih"),
  name: z
    .string()
    .min(1, "Nama Program wajib diisi")
    .max(255, "Nama Program maksimal 255 karakter"),
  thumbnail: z
    .string()
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .optional()
    .or(z.literal("")),
  price: z
    .number()
    .min(0, "Harga bulanan harus berupa angka positif atau 0"),
  daily_price: z
    .number()
    .min(0, "Harga harian harus berupa angka positif atau 0")
    .nullable()
    .optional(),
  weekly_price: z
    .number()
    .min(0, "Harga mingguan harus berupa angka positif atau 0")
    .nullable()
    .optional(),
  status: z
    .string()
    .optional(),
});

export const updateProgramSchema = createProgramSchema;

export type ProgramFormValues = z.infer<typeof createProgramSchema>;