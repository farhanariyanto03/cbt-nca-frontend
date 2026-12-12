import { z } from "zod";

export const invoiceSchema = z.object({
  profile_id: z.string().min(1, "Siswa wajib dipilih"),
  program_id: z.string().nullable().optional(),
  title: z.string().min(1, "Judul / keterangan tagihan wajib diisi"),
  billing_period: z.string().min(1, "Periode bulan tagihan wajib diisi"),
  period_months: z.number().int().min(1).max(24).optional(),
  installment_count: z.number().int().min(1).max(24).nullable().optional(),
  amount: z.number().min(1, "Nominal tagihan harus lebih besar dari 0"),
  discount: z.number().min(0, "Diskon tidak boleh negatif"),
  due_date: z.string().min(1, "Tanggal jatuh tempo wajib diisi"),
  status: z.enum(["unpaid", "pending", "partial", "paid", "overdue", "cancelled"]).optional(),
  notes: z.string().nullable().optional(),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
