import { z } from "zod";

export const myProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(255, "Nama maksimal 255 karakter"),
  phone: z
    .string()
    .min(8, "Nomor telepon minimal 8 digit")
    .max(20, "Nomor telepon maksimal 20 digit")
    .regex(/^[0-9+-\s]+$/, "Format nomor telepon tidak valid"),
  gender: z.enum(["male", "female"], {
    message: "Jenis kelamin wajib dipilih",
  }),
  birthdate: z.string().min(1, "Tanggal lahir wajib diisi"),
  address: z.string().min(3, "Alamat minimal 3 karakter"),
  education: z.string().optional().or(z.literal("")),
  password: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || val.length >= 8,
      "Password minimal 8 karakter"
    ),
});

export type MyProfileFormValues = z.infer<typeof myProfileSchema>;
