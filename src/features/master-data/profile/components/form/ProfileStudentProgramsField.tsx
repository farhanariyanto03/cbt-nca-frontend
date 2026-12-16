// Komponen field khusus role Student: pemilihan multi-program dengan infinite scroll (per_page 10) + pencarian debounced serta pengaturan siklus tagihan & tarif khusus per program.
import { useMemo, useState } from "react";
import type { FieldErrors, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { BookOpen, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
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
import { useDebounce } from "@/hooks/useDebounce";
import { useInfinitePrograms } from "@/features/master-data/programs/hooks/usePrograms";
import type { Program } from "@/features/master-data/programs/types/program.type";
import { formatProgramLabel } from "@/features/master-data/programs/utils/format-program";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import type { ProfileFormValues } from "../../schemas/profile.schema";
import type { BillingCycle } from "../../types/profile.types";
import { ProfileFormField } from "./ProfileFormField";

interface ProfileStudentProgramsFieldProps {
  setValue: UseFormSetValue<ProfileFormValues>;
  watch: UseFormWatch<ProfileFormValues>;
  errors: FieldErrors<ProfileFormValues>;
  initialPrograms?: Program[];
}

export function ProfileStudentProgramsField({
  setValue,
  watch,
  errors,
  initialPrograms = [],
}: ProfileStudentProgramsFieldProps) {
  const selectedProgramIds = watch("program_ids") ?? [];
  const programEnrollments = watch("program_enrollments") ?? [];
  const programAnchor = useComboboxAnchor();

  const [programSearch, setProgramSearch] = useState("");
  const debouncedSearch = useDebounce(programSearch, 400);
  const [cachedPrograms, setCachedPrograms] = useState<Record<string, Program>>({});

  // Merge initialPrograms, cachedPrograms, and paginated results so selected items always keep their metadata
  const knownProgramsMap = useMemo(() => {
    const map = new Map<string, Program>();
    initialPrograms.forEach((p) => map.set(p.id, p));
    Object.values(cachedPrograms).forEach((p) => map.set(p.id, p));
    return map;
  }, [initialPrograms, cachedPrograms]);

  const {
    data: programsPages,
    isLoading: loadingPrograms,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfinitePrograms({
    per_page: 10,
    search: debouncedSearch.trim() || undefined,
  });

  const fetchedPrograms = useMemo(() => {
    const list = programsPages?.pages.flatMap((page) => page.data ?? []) ?? [];
    const seen = new Set<string>();
    return list.filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }, [programsPages]);

  const allProgramsMap = useMemo(() => {
    const map = new Map(knownProgramsMap);
    fetchedPrograms.forEach((p) => map.set(p.id, p));
    return map;
  }, [knownProgramsMap, fetchedPrograms]);

  const programItems = useMemo(() => {
    const ids = fetchedPrograms.map((p) => p.id);
    if (!debouncedSearch.trim()) {
      selectedProgramIds.forEach((id) => {
        if (!ids.includes(id)) ids.push(id);
      });
    }
    return ids;
  }, [fetchedPrograms, selectedProgramIds, debouncedSearch]);

  const handleListScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (
      hasNextPage &&
      !isFetchingNextPage &&
      el.scrollTop + el.clientHeight >= el.scrollHeight - 24
    ) {
      fetchNextPage();
    }
  };

  const getProgramName = (id: string) => {
    const program = allProgramsMap.get(id);
    return program ? formatProgramLabel(program) : id;
  };

  const handleProgramsChange = (nextIds: string[]) => {
    // Cache selected program objects so they remain available across searches/pagination
    const nextCache: Record<string, Program> = {};
    nextIds.forEach((id) => {
      const found = allProgramsMap.get(id);
      if (found) nextCache[id] = found;
    });
    if (Object.keys(nextCache).length > 0) {
      setCachedPrograms((prev) => ({ ...prev, ...nextCache }));
    }

    setValue("program_ids", nextIds, { shouldValidate: true });
    const existingMap = new Map(programEnrollments.map((pe) => [pe.program_id, pe]));
    const nextEnrollments = nextIds.map((pid) => {
      return (
        existingMap.get(pid) ?? {
          program_id: pid,
          billing_cycle: "monthly" as BillingCycle,
          custom_price: null,
        }
      );
    });
    setValue("program_enrollments", nextEnrollments, { shouldValidate: true });
  };

  const updateEnrollment = (
    pid: string,
    patch: Partial<{ billing_cycle: BillingCycle; custom_price: number | null }>
  ) => {
    const updated = selectedProgramIds.map((id) => {
      const curr = programEnrollments.find((pe) => pe.program_id === id) ?? {
        program_id: id,
        billing_cycle: "monthly" as BillingCycle,
        custom_price: null,
      };
      return id === pid ? { ...curr, ...patch } : curr;
    });
    setValue("program_enrollments", updated, { shouldValidate: true });
  };

  return (
    <div className="sm:col-span-2">
      <ProfileFormField
        label="Program Belajar"
        required
        error={errors.program_ids?.message as string | undefined}
      >
        <p className="text-[12px] text-slate-500 dark:text-slate-400 -mt-0.5 mb-1.5">
          Pilih satu atau lebih program belajar untuk siswa ini.
        </p>

        <Combobox
          multiple
          autoHighlight
          items={programItems}
          value={selectedProgramIds}
          onValueChange={(val) => handleProgramsChange(val as string[])}
          onInputValueChange={(val) => setProgramSearch(val)}
          itemToStringLabel={(id) => getProgramName(id as string)}
          filter={() => true}
        >
          <ComboboxChips
            ref={programAnchor}
            className={`w-full min-h-[44px] ${
              errors.program_ids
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
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={programAnchor}>
            <ComboboxEmpty>
              {loadingPrograms ? "Memuat program..." : "Program tidak ditemukan."}
            </ComboboxEmpty>
            <ComboboxList onScroll={handleListScroll}>
              {(id) => (
                <ComboboxItem key={id as string} value={id as string}>
                  {getProgramName(id as string)}
                </ComboboxItem>
              )}
            </ComboboxList>
            {(hasNextPage || isFetchingNextPage) && (
              <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 dark:border-slate-800 py-2 text-[11px] text-slate-500 dark:text-slate-400">
                {isFetchingNextPage ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                    <span>Memuat program lainnya...</span>
                  </>
                ) : (
                  <span>Scroll ke bawah untuk memuat lainnya</span>
                )}
              </div>
            )}
          </ComboboxContent>
        </Combobox>

        {selectedProgramIds.length > 0 && (
          <div className="mt-3 space-y-2.5">
            <p className="text-[11.5px] font-semibold uppercase tracking-wide text-slate-400">
              Pengaturan Siklus & Tarif Program
            </p>
            <div className="space-y-2">
              {selectedProgramIds.map((pid) => {
                const prog = allProgramsMap.get(pid);
                const enrollment = programEnrollments.find((pe) => pe.program_id === pid) ?? {
                  program_id: pid,
                  billing_cycle: "monthly" as BillingCycle,
                  custom_price: null,
                };
                const cycle = enrollment.billing_cycle || "monthly";

                const defaultCyclePrice =
                  cycle === "daily"
                    ? prog?.daily_price
                    : cycle === "weekly"
                      ? prog?.weekly_price
                      : cycle === "monthly"
                        ? prog?.price
                        : null;

                return (
                  <div
                    key={pid}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3 text-xs"
                  >
                    <div className="sm:col-span-5 min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {getProgramName(pid)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {cycle === "custom"
                          ? "Tarif khusus per tagihan"
                          : defaultCyclePrice != null
                            ? `Tarif standar: ${formatRupiah(Number(defaultCyclePrice))}`
                            : `Tarif ${cycle === "daily" ? "harian" : "mingguan"} belum diatur di program`}
                      </p>
                    </div>

                    <div className="sm:col-span-3">
                      <select
                        value={cycle}
                        onChange={(e) =>
                          updateEnrollment(pid, {
                            billing_cycle: e.target.value as BillingCycle,
                          })
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-blue-400 focus:outline-none cursor-pointer"
                      >
                        <option value="monthly">Bulanan</option>
                        <option value="weekly">Mingguan</option>
                        <option value="daily">Harian</option>
                        <option value="custom">Custom</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4 relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                        Rp
                      </span>
                      <Input
                        type="text"
                        value={
                          enrollment.custom_price != null
                            ? formatRupiahInput(enrollment.custom_price)
                            : ""
                        }
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          updateEnrollment(pid, {
                            custom_price: raw === "" ? null : parseRupiah(raw),
                          });
                        }}
                        placeholder={
                          cycle === "custom"
                            ? "Isi nominal custom..."
                            : "Override harga (opsional)"
                        }
                        className="h-9 pl-8 text-xs rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </ProfileFormField>
    </div>
  );
}
