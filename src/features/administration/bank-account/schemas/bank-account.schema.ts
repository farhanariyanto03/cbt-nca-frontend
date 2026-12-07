import { z } from "zod";

export const bankAccountSchema = z
  .object({
    bimbel_id: z.string().optional(),
    type: z.enum(["transfer", "cash"]),
    bank_name: z
      .string()
      .min(1, "Nama Bank / Kas wajib diisi")
      .max(100, "Nama Bank / Kas maksimal 100 karakter"),
    account_number: z
      .string()
      .max(100, "Nomor Rekening maksimal 100 karakter")
      .optional()
      .nullable()
      .or(z.literal("")),
    account_holder_name: z
      .string()
      .min(1, "Nama Pemilik Rekening / Kasir wajib diisi")
      .max(150, "Nama Pemilik maksimal 150 karakter"),
    is_active: z.boolean(),
    notes: z
      .string()
      .max(500, "Catatan maksimal 500 karakter")
      .optional()
      .nullable()
      .or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.type === "transfer" && (!data.account_number || data.account_number.trim() === "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["account_number"],
        message: "Nomor Rekening wajib diisi untuk jenis Transfer Bank",
      });
    }
  });

export type BankAccountFormValues = z.infer<typeof bankAccountSchema>;
