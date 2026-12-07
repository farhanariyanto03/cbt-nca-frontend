import { z } from "zod";

export const cashFlowSchema = z.object({
  bimbel_id: z.string().optional(),
  bimbel_bank_account_id: z
    .string()
    .optional()
    .nullable()
    .or(z.literal("")),
  type: z.enum(["in", "out"], {
    message: "Jenis transaksi wajib dipilih (Pemasukan atau Pengeluaran)",
  }),
  category: z
    .string()
    .min(1, "Kategori transaksi wajib diisi")
    .max(100, "Kategori transaksi maksimal 100 karakter"),
  amount: z
    .number({ message: "Nominal harus berupa angka yang valid" })
    .min(0.01, "Nominal transaksi minimal Rp 1"),
  transaction_date: z
    .string()
    .optional()
    .nullable()
    .or(z.literal("")),
  description: z
    .string()
    .min(1, "Keterangan transaksi wajib diisi")
    .max(255, "Keterangan maksimal 255 karakter"),
  notes: z
    .string()
    .max(1000, "Catatan transaksi maksimal 1000 karakter")
    .optional()
    .nullable()
    .or(z.literal("")),
  proof_file: z
    .string()
    .max(255, "Referensi bukti maksimal 255 karakter")
    .optional()
    .nullable()
    .or(z.literal("")),
});

export type CashFlowFormValues = z.infer<typeof cashFlowSchema>;
