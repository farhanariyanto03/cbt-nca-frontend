import { z } from "zod";

export const profileSchema = z
  .object({
    role_id: z.string().min(1, "Role / Tipe User wajib dipilih"),
    user_type: z.string().optional(),
    name: z
      .string()
      .min(1, "Nama wajib diisi")
      .max(255, "Nama maksimal 255 karakter"),
    phone: z
      .string()
      .min(1, "Nomor Telepon wajib diisi")
      .regex(/^[0-9+-\s]+$/, "Format nomor telepon tidak valid"),
    gender: z.enum(["male", "female"], {
      message: "Jenis Kelamin wajib dipilih",
    }),
    birthdate: z.string().min(1, "Tanggal Lahir wajib diisi"),
    address: z.string().min(1, "Alamat wajib diisi"),
    education: z.string().optional().or(z.literal("")),
    session_rate: z.number().min(0).optional().nullable(),
    bank_name: z.string().optional().nullable().or(z.literal("")),
    bank_account_number: z.string().optional().nullable().or(z.literal("")),
    bank_account_holder: z.string().optional().nullable().or(z.literal("")),
    status: z.enum(["active", "inactive"], {
      message: "Status wajib dipilih",
    }),
    program_ids: z.array(z.string()).optional(),
    program_enrollments: z
      .array(
        z.object({
          program_id: z.string(),
          billing_cycle: z.enum(["daily", "weekly", "monthly", "custom"]),
          custom_price: z.number().min(0).nullable().optional(),
        })
      )
      .optional(),
    student_ids: z.array(z.string()).optional(),
    email: z
      .string()
      .min(1, "Email wajib diisi")
      .email("Format email tidak valid"),
    password: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => !val || val.length >= 8,
        "Password minimal 8 karakter"
      ),
  })
  .superRefine((data, ctx) => {
    if (data.user_type === "student") {
      if (!data.program_ids || data.program_ids.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Program wajib dipilih minimal 1 untuk Student",
          path: ["program_ids"],
        });
      }
    }

    if (data.user_type === "parent") {
      if (!data.student_ids || data.student_ids.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Siswa wajib dipilih minimal 1 untuk Orang Tua / Wali Murid",
          path: ["student_ids"],
        });
      }
    }
  });

export type ProfileFormValues = z.infer<typeof profileSchema>;