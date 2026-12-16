// Komponen form utama bagian Data Profil Pengguna (identitas, kontak, role, status) yang mendelegasikan field khusus ke sub-komponen per role.
import type { UseFormRegister, UseFormSetValue, UseFormWatch, FieldErrors } from "react-hook-form";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePickerInput } from "@/components/ui/date-picker";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import type { Profile } from "../../types/profile.types";
import { ProfileFormField } from "./ProfileFormField";
import { ProfileTentorFields } from "./ProfileTentorFields";
import { ProfileStudentProgramsField } from "./ProfileStudentProgramsField";
import { ProfileParentStudentsField } from "./ProfileParentStudentsField";

export interface RoleOption {
  id: string;
  value: string;
  label: string;
}

interface ProfileHeaderFormProps {
  register: UseFormRegister<ProfileFormValues>;
  setValue: UseFormSetValue<ProfileFormValues>;
  watch: UseFormWatch<ProfileFormValues>;
  errors: FieldErrors<ProfileFormValues>;
  roleOptions: RoleOption[];
  selectedRoleId: string;
  userType: string;
  initialData?: Profile | null;
}

export function ProfileHeaderForm({
  register,
  setValue,
  watch,
  errors,
  roleOptions,
  selectedRoleId,
  userType,
  initialData,
}: ProfileHeaderFormProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
            <User className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Data Profil Pengguna
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
              Identitas dan biodata lengkap pengguna
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">
        <ProfileFormField label="Nama Lengkap" required error={errors.name?.message}>
          <Input
            id="name"
            {...register("name")}
            placeholder="Contoh: Budi Santoso"
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
              errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
            }`}
          />
        </ProfileFormField>

        <ProfileFormField label="Nomor Telepon" required error={errors.phone?.message}>
          <Input
            id="phone"
            {...register("phone")}
            placeholder="Contoh: 081234567890"
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
              errors.phone ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
            }`}
          />
        </ProfileFormField>

        <ProfileFormField label="Role Pengguna" required error={errors.role_id?.message}>
          <div className="flex flex-wrap gap-2">
            {roleOptions.map((r) => {
              const isSelected = selectedRoleId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setValue("role_id", r.id, { shouldValidate: true });
                    setValue("user_type", r.value, { shouldValidate: true });
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "border-2 border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </ProfileFormField>

        <ProfileFormField label="Jenis Kelamin" required error={errors.gender?.message}>
          <div className="flex gap-2">
            {([
              { value: "male", label: "Laki-Laki" },
              { value: "female", label: "Perempuan" },
            ] as const).map((g) => {
              const isSelected = watch("gender") === g.value;
              return (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setValue("gender", g.value, { shouldValidate: true })}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "border-2 border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </ProfileFormField>

        <ProfileFormField label="Tanggal Lahir" required error={errors.birthdate?.message}>
          <DatePickerInput
            id="birthdate"
            value={watch("birthdate")}
            onChange={(val) => setValue("birthdate", val, { shouldValidate: true })}
            error={Boolean(errors.birthdate)}
            placeholder="YYYY-MM-DD"
          />
        </ProfileFormField>

        <ProfileFormField label="Pendidikan" error={errors.education?.message}>
          <Input
            id="education"
            {...register("education")}
            placeholder="Contoh: High School, S1 Pendidikan"
            className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
          />
        </ProfileFormField>

        <ProfileFormField label="Alamat" required error={errors.address?.message}>
          <Textarea
            id="address"
            {...register("address")}
            placeholder="Alamat lengkap pengguna..."
            rows={2}
            className="w-full resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
          />
        </ProfileFormField>

        <ProfileFormField label="Status" required error={errors.status?.message}>
          <div className="flex gap-2">
            {([
              { value: "active", label: "Aktif", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
              { value: "inactive", label: "Nonaktif", color: "#dc2626", bg: "rgba(239,68,68,0.1)" },
            ] as const).map((s) => {
              const isActive = watch("status") === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setValue("status", s.value, { shouldValidate: true })}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "border-2 text-slate-800 dark:text-slate-100"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                  style={isActive ? { borderColor: s.color, background: s.bg, color: s.color } : {}}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: isActive ? s.color : "#cbd5e1" }}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>
        </ProfileFormField>

        {userType === "tentor" && (
          <ProfileTentorFields register={register} errors={errors} />
        )}

        {userType === "student" && (
          <ProfileStudentProgramsField
            setValue={setValue}
            watch={watch}
            errors={errors}
            initialPrograms={initialData?.programs}
          />
        )}

        {userType === "parent" && (
          <ProfileParentStudentsField
            setValue={setValue}
            watch={watch}
            errors={errors}
            initialData={initialData}
          />
        )}
      </CardContent>
    </Card>
  );
}
