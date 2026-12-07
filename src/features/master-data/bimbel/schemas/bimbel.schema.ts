import { z } from "zod";

export const bimbelSchema = z
  .object({
    name: z
      .string()
      .min(1, "Nama bimbel wajib diisi")
      .max(255, "Nama maksimal 255 karakter"),
    slug: z.string().max(255).optional().or(z.literal("")),
    email: z
      .string()
      .email("Format email tidak valid")
      .optional()
      .or(z.literal("")),
    phone: z.string().max(30).optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),
    status: z.enum(["active", "inactive", "suspended"], {
      message: "Status wajib dipilih",
    }),
    subscription_price: z
      .number({ message: "Harga berlangganan harus berupa angka" })
      .min(0, "Harga berlangganan minimal 0"),
    subscription_expires_at: z.string().optional().or(z.literal("")),
    max_students: z
      .number({ message: "Kuota siswa harus berupa angka" })
      .min(1, "Kuota siswa minimal 1"),
    max_teachers: z
      .number({ message: "Kuota tentor harus berupa angka" })
      .min(1, "Kuota tentor minimal 1"),

    // Opsional Akun Owner Awal
    owner_name: z.string().max(255).optional().or(z.literal("")),
    owner_email: z
      .string()
      .email("Format email owner tidak valid")
      .optional()
      .or(z.literal("")),
    owner_password: z.string().optional().or(z.literal("")),
    owner_phone: z.string().max(30).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.owner_email && data.owner_email.trim() !== "") {
      if (!data.owner_password || data.owner_password.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password owner wajib diisi minimal 6 karakter jika email owner diisi",
          path: ["owner_password"],
        });
      }
    }
  });

export type BimbelFormValues = z.infer<typeof bimbelSchema>;
