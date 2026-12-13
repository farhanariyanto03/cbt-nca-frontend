import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { Lock, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import { ProfileFormField } from "./ProfileFormField";

interface ProfileAccountFormProps {
  register: UseFormRegister<ProfileFormValues>;
  errors: FieldErrors<ProfileFormValues>;
  isEditMode?: boolean;
}

export function ProfileAccountForm({
  register,
  errors,
  isEditMode = false,
}: ProfileAccountFormProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
            <Mail className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Akun Login (User CBT)
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              {isEditMode
                ? "Kelola email login dan ubah kata sandi akun pengguna ini"
                : "Akun login pengguna otomatis dibuat bersamaan dengan profil ini"}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
        <ProfileFormField label="Email Akun" required error={errors.email?.message}>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              id="email"
              type="email"
              {...register("email")}
              placeholder="contoh: user@cbt.com"
              className={`h-10 pl-9.5 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.email ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </div>
        </ProfileFormField>

        <ProfileFormField label="Kata Sandi (Password)" error={errors.password?.message}>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              id="password"
              type="password"
              {...register("password")}
              placeholder={
                isEditMode
                  ? "Kosongkan jika tidak ingin mengubah password"
                  : "Default: password (kosongkan jika pakai default)"
              }
              className={`h-10 pl-9.5 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.password ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </div>
          <p className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-1">
            {isEditMode
              ? "Kosongkan jika tidak ingin mengubah kata sandi akun ini."
              : "Jika dikosongkan, kata sandi awal otomatis diset: password"}
          </p>
        </ProfileFormField>
      </CardContent>
    </Card>
  );
}
