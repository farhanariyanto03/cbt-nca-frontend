import { useMemo } from "react";
import type { UseFormRegister, UseFormSetValue, UseFormWatch, FieldErrors } from "react-hook-form";
import { BookOpen, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import { useComboboxAnchor } from "@/components/ui/use-combobox-anchor";
import { showWarningToast } from "@/components/ui/sweet-alert";
import { useProfiles } from "../../hooks/useProfiles";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import type { Profile } from "../../types/profile.types";
import { ProfileFormField } from "./ProfileFormField";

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
  const selectedProgramIds = watch("program_ids") ?? [];
  const selectedStudentIds = watch("student_ids") ?? [];

  const { data: programsData, isLoading: loadingPrograms } = usePrograms({ all: true });
  const programs = programsData?.data ?? [];

  const activeProgramCategoryId = useMemo(() => {
    if (selectedProgramIds.length === 0) return null;
    const firstSelected = programs.find((p) => p.id === selectedProgramIds[0]);
    return firstSelected?.learning_category_id ?? null;
  }, [selectedProgramIds, programs]);

  const activeProgramCategoryName = useMemo(() => {
    if (!activeProgramCategoryId) return null;
    const found = programs.find((p) => p.learning_category_id === activeProgramCategoryId);
    return found?.learning_category?.name ?? null;
  }, [activeProgramCategoryId, programs]);

  const programItems = useMemo(() => {
    if (!activeProgramCategoryId) return programs.map((p) => p.id);
    return programs
      .filter(
        (p) =>
          p.learning_category_id === activeProgramCategoryId ||
          selectedProgramIds.includes(p.id)
      )
      .map((p) => p.id);
  }, [programs, activeProgramCategoryId, selectedProgramIds]);

  const getProgramName = (id: string) => {
    const program = programs.find((p) => p.id === id);
    return program ? formatProgramLabel(program) : id;
  };
  const programAnchor = useComboboxAnchor();

  const { data: studentsData, isLoading: loadingStudents } = useProfiles({
    all: true,
    user_type: "student",
  });
  const studentsList = studentsData?.data ?? [];
  const studentItems = studentsList.map((s) => s.id);
  const getStudentLabel = (id: string) => {
    const found = studentsList.find((s) => s.id === id);
    if (found) return found.phone ? `${found.name} (${found.phone})` : found.name;
    const fromProfile = initialData?.students?.find((s) => s.id === id);
    return fromProfile?.name ?? id;
  };
  const studentAnchor = useComboboxAnchor();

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
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
          />
        </ProfileFormField>

        <ProfileFormField label="Nomor Telepon" required error={errors.phone?.message}>
          <Input
            id="phone"
            {...register("phone")}
            placeholder="Contoh: 081234567890"
            className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${errors.phone ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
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
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${isSelected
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
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${isSelected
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
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition-all cursor-pointer ${isActive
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
          <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 space-y-4">
            <div>
              <h4 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                Pengaturan Honor & Rekening Bank Tentor
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Tarif dasar per jam untuk kalkulasi slip gaji otomatis dan info rekening tujuan transfer.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ProfileFormField label="Tarif Dasar per Sesi (Rp)" error={errors.session_rate?.message}>
                <Input
                  type="number"
                  min="0"
                  step="1000"
                  {...register("session_rate", { valueAsNumber: true })}
                  placeholder="Contoh: 50000"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                />
              </ProfileFormField>

              <ProfileFormField label="Nama Bank Tentor" error={errors.bank_name?.message}>
                <Input
                  type="text"
                  {...register("bank_name")}
                  placeholder="Contoh: BCA / Mandiri / BRI"
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                />
              </ProfileFormField>

              <ProfileFormField label="Nomor Rekening" error={errors.bank_account_number?.message}>
                <Input
                  type="text"
                  {...register("bank_account_number")}
                  placeholder="Nomor rekening bank..."
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                />
              </ProfileFormField>

              <ProfileFormField label="Nama Pemilik Rekening" error={errors.bank_account_holder?.message}>
                <Input
                  type="text"
                  {...register("bank_account_holder")}
                  placeholder="Nama sesuai buku tabungan..."
                  className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px]"
                />
              </ProfileFormField>
            </div>
          </div>
        )}

        {userType === "student" && (
          <div className="sm:col-span-2">
            <ProfileFormField
              label="Program Belajar"
              required
              error={errors.program_ids?.message as string | undefined}
            >
              <p className="text-[12px] text-slate-500 dark:text-slate-400 -mt-0.5 mb-1.5">
                Pilih satu atau lebih program dalam jenis program yang sama.
                {activeProgramCategoryName && (
                  <span className="ml-1 font-semibold text-blue-600 dark:text-blue-400">
                    (Jenis program aktif: {activeProgramCategoryName})
                  </span>
                )}
              </p>
              <Combobox
                multiple
                autoHighlight
                items={programItems}
                value={selectedProgramIds}
                onValueChange={(val) => {
                  const nextIds = val as string[];
                  if (nextIds.length > 1) {
                    const firstCat = programs.find(
                      (p) => p.id === nextIds[0]
                    )?.learning_category_id;
                    const hasMismatch = nextIds.some((id) => {
                      const cat = programs.find((p) => p.id === id)?.learning_category_id;
                      return firstCat && cat && cat !== firstCat;
                    });
                    if (hasMismatch) {
                      showWarningToast(
                        "Program yang dipilih harus berada di jenis program yang sama."
                      );
                      return;
                    }
                  }
                  setValue("program_ids", nextIds, { shouldValidate: true });
                }}
                itemToStringLabel={(id) => getProgramName(id as string)}
                filter={(id, query) => {
                  const q = query.toLowerCase().trim();
                  if (!q) return true;
                  return getProgramName(id as string).toLowerCase().includes(q);
                }}
              >
                <ComboboxChips
                  ref={programAnchor}
                  className={`w-full min-h-[44px] ${errors.program_ids
                    ? "border-red-400 dark:border-red-500 focus-within:border-red-400"
                    : ""
                    }`}
                >
                  <ComboboxValue>
                    {(values) => (
                      <>
                        {(values as string[]).map((id) => (
                          <ComboboxChip key={id} className="gap-1.5 py-1">
                            <BookOpen className="h-3 w-3 text-blue-500 shrink-0" />
                            {getProgramName(id)}
                          </ComboboxChip>
                        ))}
                        <ComboboxChipsInput
                          placeholder={
                            loadingPrograms
                              ? "Memuat program..."
                              : selectedProgramIds.length === 0
                                ? "Cari dan pilih program..."
                                : ""
                          }
                          disabled={loadingPrograms}
                        />
                      </>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
                <ComboboxContent anchor={programAnchor}>
                  <ComboboxEmpty>
                    {loadingPrograms ? "Memuat program..." : "Program tidak ditemukan."}
                  </ComboboxEmpty>
                  <ComboboxList>
                    {(id) => (
                      <ComboboxItem key={id as string} value={id as string}>
                        {getProgramName(id as string)}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </ProfileFormField>
          </div>
        )}

        {userType === "parent" && (
          <div className="sm:col-span-2">
            <ProfileFormField
              label="Siswa yang Diwakili"
              required
              error={errors.student_ids?.message as string | undefined}
            >
              <p className="text-[12px] text-slate-500 dark:text-slate-400 -mt-0.5 mb-1.5">
                Pilih satu atau lebih siswa yang terhubung dengan akun orang tua / wali murid ini.
              </p>
              <Combobox
                multiple
                autoHighlight
                items={studentItems}
                value={selectedStudentIds}
                onValueChange={(val) =>
                  setValue("student_ids", val as string[], { shouldValidate: true })
                }
                itemToStringLabel={(id) => getStudentLabel(id as string)}
                filter={(id, query) => {
                  const q = query.toLowerCase().trim();
                  if (!q) return true;
                  return getStudentLabel(id as string).toLowerCase().includes(q);
                }}
              >
                <ComboboxChips
                  ref={studentAnchor}
                  className={`w-full min-h-[44px] ${errors.student_ids
                    ? "border-red-400 dark:border-red-500 focus-within:border-red-400"
                    : ""
                    }`}
                >
                  <ComboboxValue>
                    {(values) => (
                      <>
                        {(values as string[]).map((id) => (
                          <ComboboxChip key={id} className="gap-1.5 py-1">
                            <User className="h-3 w-3 text-sky-500 shrink-0" />
                            {getStudentLabel(id)}
                          </ComboboxChip>
                        ))}
                        <ComboboxChipsInput
                          placeholder={
                            loadingStudents
                              ? "Memuat daftar siswa..."
                              : selectedStudentIds.length === 0
                                ? "Cari dan pilih siswa..."
                                : ""
                          }
                          disabled={loadingStudents}
                        />
                      </>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
                <ComboboxContent anchor={studentAnchor}>
                  <ComboboxEmpty>
                    {loadingStudents ? "Memuat siswa..." : "Siswa tidak ditemukan."}
                  </ComboboxEmpty>
                  <ComboboxList>
                    {(id) => (
                      <ComboboxItem key={id as string} value={id as string}>
                        {getStudentLabel(id as string)}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </ProfileFormField>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
