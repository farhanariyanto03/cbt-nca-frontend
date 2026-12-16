// Komponen field khusus role Orang Tua / Wali: pemilihan satu atau lebih siswa yang terhubung (mengecualikan siswa yang sudah dimiliki orang tua lain).
import { useMemo } from "react";
import type { FieldErrors, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { User } from "lucide-react";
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
import { useProfiles } from "../../hooks/useProfiles";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import type { Profile } from "../../types/profile.types";
import { ProfileFormField } from "./ProfileFormField";

interface ProfileParentStudentsFieldProps {
  setValue: UseFormSetValue<ProfileFormValues>;
  watch: UseFormWatch<ProfileFormValues>;
  errors: FieldErrors<ProfileFormValues>;
  initialData?: Profile | null;
}

export function ProfileParentStudentsField({
  setValue,
  watch,
  errors,
  initialData,
}: ProfileParentStudentsFieldProps) {
  const selectedStudentIds = watch("student_ids") ?? [];
  const studentAnchor = useComboboxAnchor();

  const { data: studentsData, isLoading: loadingStudents } = useProfiles({
    all: true,
    user_type: "student",
  });
  const { data: parentsData, isLoading: loadingParents } = useProfiles({
    all: true,
    user_type: "parent",
  });

  const studentsList = useMemo(() => studentsData?.data ?? [], [studentsData]);

  // Kumpulkan ID siswa yang sudah terhubung dengan akun orang tua lain
  const assignedStudentIdsByOtherParents = useMemo(() => {
    const taken = new Set<string>();
    const parents = parentsData?.data ?? [];
    for (const parent of parents) {
      if (initialData?.id && parent.id === initialData.id) continue;
      for (const s of parent.students ?? []) {
        taken.add(s.id);
      }
    }
    return taken;
  }, [parentsData, initialData?.id]);

  const studentItems = useMemo(() => {
    return studentsList
      .filter((s) => !assignedStudentIdsByOtherParents.has(s.id))
      .map((s) => s.id);
  }, [studentsList, assignedStudentIdsByOtherParents]);

  const isLoadingList = loadingStudents || loadingParents;

  const getStudentLabel = (id: string) => {
    const found = studentsList.find((s) => s.id === id);
    if (found) return found.phone ? `${found.name} (${found.phone})` : found.name;
    const fromProfile = initialData?.students?.find((s) => s.id === id);
    return fromProfile?.name ?? id;
  };

  return (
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
            className={`w-full min-h-[44px] ${
              errors.student_ids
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
                      isLoadingList
                        ? "Memuat daftar siswa..."
                        : selectedStudentIds.length === 0
                          ? "Cari dan pilih siswa..."
                          : ""
                    }
                    disabled={isLoadingList}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={studentAnchor}>
            <ComboboxEmpty>
              {isLoadingList ? "Memuat siswa..." : "Siswa tidak ditemukan."}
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
  );
}
