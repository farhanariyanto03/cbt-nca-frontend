import { z } from "zod";

export const createUserSchema = z.object({
  email: z
    .string()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter"),
  profile_id: z
    .string()
    .optional()
    .or(z.literal("")),
  role_id: z
    .string()
    .min(1, "Role wajib dipilih")
    .uuid("Role tidak valid"),
});

export const updateUserSchema = z.object({
  email: z
    .string()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 8, {
      message: "Password minimal 8 karakter",
    }),
  profile_id: z
    .string()
    .optional()
    .or(z.literal("")),
  role_id: z
    .string()
    .min(1, "Role wajib dipilih")
    .uuid("Role tidak valid"),
});

export type UserFormValues = {
  email: string;
  password?: string;
  profile_id?: string;
  role_id: string;
};

