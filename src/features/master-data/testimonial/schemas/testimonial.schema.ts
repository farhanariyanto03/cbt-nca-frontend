import { z } from "zod";

export const testimonialSchema = z.object({
  name: z
    .string()
    .min(1, "Nama wajib diisi")
    .max(255, "Nama maksimal 255 karakter"),
  role_label: z
    .string()
    .max(255, "Label peran maksimal 255 karakter")
    .optional()
    .nullable(),
  rating: z
    .number({ error: "Rating harus berupa angka" })
    .int()
    .min(1, "Rating minimal 1")
    .max(5, "Rating maksimal 5"),
  content: z.string().min(1, "Isi testimoni wajib diisi"),
  status: z.enum(["active", "inactive"]),
});

export type TestimonialFormValues = z.infer<typeof testimonialSchema>;
