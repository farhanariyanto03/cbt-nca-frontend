import { z } from "zod";

export const createModulSchema = z.object({
  program_id: z.string().min(1, "Program wajib dipilih"),
  name: z
    .string()
    .min(1, "Nama Modul wajib diisi")
    .max(255, "Nama Modul maksimal 255 karakter"),
  description: z.string().optional().or(z.literal("")),
  status: z.string().optional(),
  profile_ids: z.array(z.string()).optional(),
});

export const updateModulSchema = createModulSchema;

export type ModulFormValues = z.infer<typeof createModulSchema>;

