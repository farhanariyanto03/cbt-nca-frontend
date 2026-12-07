import { z } from "zod";

export const roleSchema = z.object({
  name: z
    .string()
    .min(1, "Nama Role wajib diisi")
    .max(255, "Nama Role maksimal 255 karakter"),
  permissions: z
    .array(z.string())
    .min(1, "Wajib memilih minimal satu hak akses (permission) untuk role ini"),
});

export type RoleFormValues = z.infer<typeof roleSchema>;
