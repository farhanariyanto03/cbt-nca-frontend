// Komponen pemilih program belajar siswa pada form tagihan: mendukung mode gabung semua, tagih satuan, katalog umum, serta rincian akumulasi harian/mingguan/bulanan.
import { AlertCircle, CheckCircle2, GitBranch, GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { formatRupiah } from "@/lib/format-price";
import type { BillingCycle } from "@/features/master-data/profile/types/profile.types";
import type { Program } from "@/features/master-data/programs/types/program.type";
import {
  computeProgramSubtotal,
  getCycleMeta,
  resolveProgramBreakdown,
  type ComboboxOption,
  type EnrolledProgramItem,
} from "./invoice-form.helpers";

interface InvoiceProgramSelectorProps {
  isEditMode: boolean;
  selectedProfileId: string;
  selectedProgramId?: string | null;
  initialProgramName?: string | null;
  initialProfilePrograms?: EnrolledProgramItem[];
  currentAmount?: number;
  showManualCatalog: boolean;
  setShowManualCatalog: (val: boolean) => void;
  isCombinedMode: boolean;
  enrolledPrograms: EnrolledProgramItem[];
  totalEnrolledPrice: number;
  periodMonths: number;
  unitQtyMap: Record<string, number>;
  globalPrograms: Program[];
  globalProgramOptions: ComboboxOption[];
  selectedGlobalProgramOption: ComboboxOption | null;
  onClearProgram: () => void;
  onCombineAll: () => void;
  onPickProgram: (
    progId: string,
    progName: string,
    progPrice: number,
    billingCycle?: BillingCycle
  ) => void;
  onUnitQtyChange: (progId: string, rawQty: number) => void;
}

export function InvoiceProgramSelector({
  isEditMode,
  selectedProfileId,
  selectedProgramId,
  initialProgramName,
  initialProfilePrograms = [],
  currentAmount = 0,
  showManualCatalog,
  setShowManualCatalog,
  isCombinedMode,
  enrolledPrograms,
  totalEnrolledPrice,
  periodMonths,
  unitQtyMap,
  globalPrograms,
  globalProgramOptions,
  selectedGlobalProgramOption,
  onClearProgram,
  onCombineAll,
  onPickProgram,
  onUnitQtyChange,
}: InvoiceProgramSelectorProps) {
  if (isEditMode) {
    if (!initialProgramName && initialProfilePrograms.length > 0) {
      const breakdown = resolveProgramBreakdown(
        initialProfilePrograms,
        currentAmount,
        periodMonths
      );
      return (
        <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center justify-between">
            <span className="font-semibold flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-slate-400" />
              Gabungan {breakdown.length} Program
            </span>
            <span className="text-[11px] text-slate-400">(Terkunci saat edit)</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {breakdown.map((prog) => {
              const meta = getCycleMeta(prog.billing_cycle);
              return (
                <div
                  key={prog.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-[11px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-medium truncate">{prog.name}</span>
                    <span className="shrink-0 rounded bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      {meta.label}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-slate-500 dark:text-slate-400">
                      {formatRupiah(prog.unit_price)}
                      {meta.unit}
                      {prog.inferredQty !== null ? ` × ${prog.inferredQty} ${meta.qtyUnit}` : ""}
                    </span>
                    {prog.subtotal !== null && (
                      <span className="ml-1.5 font-bold text-slate-800 dark:text-slate-100">
                        = {formatRupiah(prog.subtotal)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 text-xs text-slate-700 dark:text-slate-300">
        <GraduationCap className="h-4 w-4 text-slate-400" />
        <span className="font-semibold">
          {initialProgramName || selectedGlobalProgramOption?.label || "Tidak terikat program"}
        </span>
        <span className="ml-auto text-[11px] text-slate-400">(Terkunci saat edit)</span>
      </div>
    );
  }

  if (!selectedProfileId) {
    return (
      <div className="flex h-10 items-center gap-2 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 px-3 text-xs text-slate-400">
        <GraduationCap className="h-4 w-4 text-slate-300 dark:text-slate-600" />
        <span>Pilih siswa di sebelah kiri untuk melihat program belajarnya</span>
      </div>
    );
  }

  if (showManualCatalog) {
    return (
      <div className="flex flex-col gap-1.5">
        <Combobox<ComboboxOption>
          items={globalProgramOptions}
          value={selectedGlobalProgramOption}
          onValueChange={(item) => {
            if (item) {
              const prog = globalPrograms.find((g) => g.id === item.value);
              onPickProgram(item.value, item.label, prog?.price ?? 0);
            } else {
              onClearProgram();
            }
          }}
          itemToStringLabel={(item) => item?.label ?? ""}
          itemToStringValue={(item) => String(item?.value ?? "")}
          filter={(item, query) => item.label.toLowerCase().includes(query.toLowerCase().trim())}
        >
          <ComboboxInput placeholder="Cari program dari katalog umum..." showClear />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>Program tidak ditemukan</ComboboxEmpty>
              <ComboboxCollection>
                {(item: ComboboxOption) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowManualCatalog(false)}
            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Kembali ke program siswa
          </button>
        </div>
      </div>
    );
  }

  if (enrolledPrograms.length === 1) {
    const single = enrolledPrograms[0];
    const meta = getCycleMeta(single.billing_cycle);
    const isQtyBased = single.billing_cycle === "daily" || single.billing_cycle === "weekly";

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 p-2.5 transition-all">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[12.5px] font-bold text-blue-950 dark:text-blue-100">
                  {single.name}
                </span>
                <span className="inline-flex items-center rounded-md bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.2 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                  {meta.label}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Biaya:{" "}
                <strong className="text-slate-700 dark:text-slate-200">
                  {formatRupiah(single.unit_price)}
                  {meta.unit}
                </strong>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <button
              type="button"
              onClick={() => setShowManualCatalog(true)}
              title="Pilih program lain dari katalog"
              className="text-[11px] text-slate-400 hover:text-slate-600 underline cursor-pointer ml-1"
            >
              Ganti
            </button>
          </div>
        </div>

        {isQtyBased && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3 py-2 text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Jumlah {meta.qtyUnit}:
            </span>
            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                min={1}
                value={unitQtyMap[single.id] === 0 ? "" : (unitQtyMap[single.id] ?? 1)}
                onChange={(e) => {
                  const val = e.target.value;
                  onUnitQtyChange(single.id, val === "" ? 0 : Math.max(1, Number(val)));
                }}
                onBlur={() => {
                  if (!unitQtyMap[single.id] || unitQtyMap[single.id] < 1) {
                    onUnitQtyChange(single.id, 1);
                  }
                }}
                className="h-8 w-20 text-center text-xs rounded-lg"
              />
              <span className="text-[11px] text-slate-500">
                = {formatRupiah(computeProgramSubtotal(single, periodMonths, unitQtyMap))}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (enrolledPrograms.length > 1) {
    const showBreakdown =
      isCombinedMode ||
      enrolledPrograms.some(
        (p) =>
          p.id === selectedProgramId &&
          (p.billing_cycle === "daily" || p.billing_cycle === "weekly")
      );

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Siswa terdaftar di {enrolledPrograms.length} program:
          </span>
          <button
            type="button"
            onClick={() => setShowManualCatalog(true)}
            className="text-[10.5px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Katalog lain
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onCombineAll}
            className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
              isCombinedMode
                ? "border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 text-blue-950 dark:text-blue-50 ring-1 ring-blue-500 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${
                  isCombinedMode
                    ? "bg-blue-600 text-white"
                    : "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300"
                }`}
              >
                <GitBranch className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-[12.5px] font-bold leading-tight">
                    Gabungkan Semua ({enrolledPrograms.length} Program)
                  </p>
                  <span className="inline-flex items-center rounded-md bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.2 text-[9.5px] font-semibold text-blue-700 dark:text-blue-300">
                    Rekomendasi Siswa Baru
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total Gabungan:{" "}
                  <strong className="text-slate-800 dark:text-slate-100">
                    {formatRupiah(totalEnrolledPrice)}
                  </strong>
                </p>
              </div>
            </div>
            {isCombinedMode ? (
              <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold text-[11px]">
                <span>Dipilih</span>
                <CheckCircle2 className="h-4 w-4" />
              </div>
            ) : (
              <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                Pilih Gabungan
              </span>
            )}
          </button>

          <div className="relative my-0.5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-slate-400">
              <span className="bg-white dark:bg-slate-900 px-2 font-semibold">
                Atau tagih satuan per program:
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {enrolledPrograms.map((prog) => {
              const isSelected = !isCombinedMode && selectedProgramId === prog.id;
              const cycleMeta = getCycleMeta(prog.billing_cycle);
              return (
                <button
                  type="button"
                  key={prog.id}
                  onClick={() =>
                    onPickProgram(prog.id, prog.name, prog.unit_price, prog.billing_cycle)
                  }
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-950 dark:text-blue-50 ring-1 ring-blue-500"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                      }`}
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[11.5px] font-bold leading-tight truncate">{prog.name}</p>
                        <span className="shrink-0 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 text-[9.5px] font-semibold text-slate-600 dark:text-slate-300">
                          {cycleMeta.label}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                        {formatRupiah(prog.unit_price)}
                        {cycleMeta.unit}
                      </p>
                    </div>
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  ) : (
                    <span className="text-[10px] text-slate-400 shrink-0">Pilih</span>
                  )}
                </button>
              );
            })}
          </div>

          {showBreakdown && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2 text-[11.5px]">
              <p className="font-semibold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider">
                Rincian Akumulasi Tagihan
              </p>
              {(isCombinedMode
                ? enrolledPrograms
                : enrolledPrograms.filter((p) => p.id === selectedProgramId)
              ).map((prog) => {
                const meta = getCycleMeta(prog.billing_cycle);
                const isQtyBased = prog.billing_cycle === "daily" || prog.billing_cycle === "weekly";
                const rawQty = unitQtyMap[prog.id] ?? 1;
                const subtotal = computeProgramSubtotal(prog, periodMonths, unitQtyMap);
                return (
                  <div
                    key={prog.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b last:border-b-0 border-slate-200/60 dark:border-slate-800 pb-1.5 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {prog.name}
                      </span>{" "}
                      <span className="text-slate-400">
                        ({meta.label} • {formatRupiah(prog.unit_price)}
                        {meta.unit})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      {isQtyBased ? (
                        <div className="flex items-center gap-1">
                          <span className="text-slate-400">×</span>
                          <Input
                            type="number"
                            min={1}
                            value={rawQty === 0 ? "" : rawQty}
                            onChange={(e) => {
                              const val = e.target.value;
                              onUnitQtyChange(prog.id, val === "" ? 0 : Math.max(1, Number(val)));
                            }}
                            onBlur={() => {
                              if (!unitQtyMap[prog.id] || unitQtyMap[prog.id] < 1) {
                                onUnitQtyChange(prog.id, 1);
                              }
                            }}
                            className="h-7 w-16 text-center text-xs rounded-lg bg-white dark:bg-slate-900"
                          />
                          <span className="text-slate-500">{meta.qtyUnit}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">× {periodMonths} bln</span>
                      )}
                      <span className="font-bold text-slate-900 dark:text-slate-100 min-w-[78px] text-right">
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 p-2 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 text-amber-800 dark:text-amber-200 text-[11.5px]">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <span>Siswa ini belum terdaftar di program manapun.</span>
      </div>
      <Combobox<ComboboxOption>
        items={globalProgramOptions}
        value={selectedGlobalProgramOption}
        onValueChange={(item) => {
          if (item) {
            const prog = globalPrograms.find((g) => g.id === item.value);
            onPickProgram(item.value, item.label, prog?.price ?? 0);
          } else {
            onClearProgram();
          }
        }}
        itemToStringLabel={(item) => item?.label ?? ""}
        itemToStringValue={(item) => String(item?.value ?? "")}
        filter={(item, query) => item.label.toLowerCase().includes(query.toLowerCase().trim())}
      >
        <ComboboxInput placeholder="Pilih program dari katalog bimbel (opsional)..." showClear />
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>Program tidak ditemukan</ComboboxEmpty>
            <ComboboxCollection>
              {(item: ComboboxOption) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxCollection>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
