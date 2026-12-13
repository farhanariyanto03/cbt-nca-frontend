import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxValue,
} from "@/components/ui/combobox";
import { useComboboxAnchor } from "@/components/ui/use-combobox-anchor";
import { usePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";
import { useProfiles } from "@/features/master-data/profile/hooks/useProfiles";
import {
  createModulSchema,
  type ModulFormValues,
} from "../../schemas/modul.schema";
import type { Modul } from "../../types/modul.type";

type ComboboxOption = {
  value: string;
  label: string;
};

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </Label>
      {children}
      {error && (
        <p className="flex items-center gap-1 text-[11.5px] font-medium text-red-500">
          <X className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export interface ModulFormProps {
  initialData?: Modul | null;
  onSubmit: (values: ModulFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
}

export function ModulForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
}: ModulFormProps) {
  // Fetch programs for select option dropdown
  const { data: programsResponse } = usePrograms({ all: true });
  const programsList = programsResponse?.data || [];

  // Fetch tentor profiles for profile selection
  const { data: profilesResponse, isLoading: isLoadingProfiles } = useProfiles({ all: true });
  const profilesList = useMemo(() => {
    const list = profilesResponse?.data || [];
    return list.filter((p) => p.user_type === "tentor");
  }, [profilesResponse]);

  const profileItems = useMemo(() => profilesList.map((p) => p.id), [profilesList]);
  const getProfileName = (pId: string) => {
    const fromList = profilesList.find((p) => p.id === pId)?.name;
    if (fromList) return fromList;
    const fromModul =
      initialData?.profiles?.find((p) => p.id === pId)?.name ||
      (initialData?.tentors || initialData?.teachers)?.find((t) => t.id === pId)?.name;
    return fromModul ?? pId;
  };
  const getProfileUserType = (pId: string) => profilesList.find((p) => p.id === pId)?.user_type ?? "";

  const profileAnchor = useComboboxAnchor();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ModulFormValues>({
    resolver: zodResolver(createModulSchema),
    defaultValues: {
      program_id: "",
      name: "",
      description: "",
      status: "active",
      profile_ids: [],
    },
  });

  const programItems: ComboboxOption[] = useMemo(() => {
    return programsList.map((p) => ({
      value: p.id,
      label: formatProgramLabel(p),
    }));
  }, [programsList]);

  const selectedProgramId = watch("program_id");
  const selectedProfileIds = watch("profile_ids") ?? [];

  const selectedProgramItem = useMemo(() => {
    if (!selectedProgramId) return null;
    return programItems.find((i) => String(i.value) === String(selectedProgramId)) || null;
  }, [selectedProgramId, programItems]);

  useEffect(() => {
    if (initialData) {
      const assignedProfileIds =
        initialData.profiles?.map((p) => p.id) ||
        (initialData.tentors || initialData.teachers)?.map((t) => t.id) ||
        [];

      reset({
        program_id: initialData.program_id || "",
        name: initialData.name || "",
        description: initialData.description || "",
        status: initialData.status || "active",
        profile_ids: assignedProfileIds,
      });
    }
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      {/*  SECTION: Informasi Modul  */}
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          {/* Program */}
          <FormField label="Program" required error={errors.program_id?.message}>
            <Combobox<ComboboxOption>
              items={programItems}
              value={selectedProgramItem}
              onValueChange={(item) => {
                setValue("program_id", item ? String(item.value) : "", { shouldValidate: true });
              }}
              itemToStringLabel={(item) => item?.label ?? ""}
              itemToStringValue={(item) => String(item?.value ?? "")}
            >
              <ComboboxInput placeholder="Cari & pilih program..." showClear />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxEmpty>Program tidak ditemukan</ComboboxEmpty>
                  {programItems.map((item) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </FormField>

          {/* Nama Modul */}
          <FormField label="Nama Modul" required error={errors.name?.message}>
            <Input
              id="name"
              {...register("name")}
              placeholder="Contoh: Modul 1: Kalkulus & Limit Fungsi..."
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </FormField>

          {/* Profile (Multi Select) */}
          <div className="md:col-span-2">
            <FormField
              label="Profile (Tentor Pengajar)"
              error={errors.profile_ids?.message as string | undefined}
            >
              <Combobox
                multiple
                autoHighlight
                items={profileItems}
                value={selectedProfileIds}
                onValueChange={(val) =>
                  setValue("profile_ids", val as string[], { shouldValidate: true })
                }
              >
                <ComboboxChips
                  ref={profileAnchor}
                  className={`w-full min-h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] ${
                    errors.profile_ids ? "border-red-500 focus-within:border-red-500" : ""
                  }`}
                >
                  <ComboboxValue>
                    {(values) => (
                      <>
                        {(values as string[]).map((pId) => (
                          <ComboboxChip key={pId}>
                            <div className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-blue-500" />
                              <span>{getProfileName(pId)}</span>
                            </div>
                          </ComboboxChip>
                        ))}
                        <ComboboxChipsInput
                          placeholder={
                            isLoadingProfiles
                              ? "Memuat data profile..."
                              : selectedProfileIds.length === 0
                              ? "Cari dan pilih tentor pengajar..."
                              : ""
                          }
                          disabled={isLoadingProfiles}
                        />
                      </>
                    )}
                  </ComboboxValue>
                </ComboboxChips>
                <ComboboxContent anchor={profileAnchor}>
                  <ComboboxEmpty>
                    {isLoadingProfiles ? "Memuat profile..." : "Tentor pengajar tidak ditemukan."}
                  </ComboboxEmpty>
                  <ComboboxList>
                    {(pId) => (
                      <ComboboxItem key={pId as string} value={pId as string}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-slate-400" />
                            <span>{getProfileName(pId as string)}</span>
                          </div>
                          {getProfileUserType(pId as string) && (
                            <span className="text-[10.5px] uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                              {getProfileUserType(pId as string)}
                            </span>
                          )}
                        </div>
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </FormField>
          </div>

          {/* Deskripsi */}
          <div className="md:col-span-2">
            <FormField label="Deskripsi" error={errors.description?.message}>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Deskripsi singkat mengenai modul pembelajaran..."
                rows={4}
                className="w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>
          </div>

          {/* Buttons */}
          <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
            <Link
              to="/master-data/modul"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
            >
              Batal
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-blue-600 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditMode ? "Simpan" : "Simpan"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
