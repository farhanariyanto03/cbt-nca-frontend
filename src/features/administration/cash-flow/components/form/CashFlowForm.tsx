import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Save,
  X,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxCollection,
} from "@/components/ui/combobox";
import { formatRupiahInput, parseRupiah } from "@/lib/format-price";
import {
  cashFlowSchema,
  type CashFlowFormValues,
} from "../../schemas/cash-flow.schema";
import type { CashFlow, CashFlowType } from "../../types/cash-flow.types";
import {
  CASH_FLOW_CATEGORIES_IN,
  CASH_FLOW_CATEGORIES_OUT,
} from "../../types/cash-flow.types";
import type { BankAccount } from "@/features/administration/bank-account/types/bank-account.types";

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

export interface CashFlowFormProps {
  initialData?: CashFlow | null;
  onSubmit: (values: CashFlowFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
  backUrl?: string;
  bankAccounts?: BankAccount[];
  defaultBankAccountId?: string;
}

export function CashFlowForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  backUrl = "/administrasi/cash-flow",
  bankAccounts = [],
  defaultBankAccountId,
}: CashFlowFormProps) {
  const todayIso = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CashFlowFormValues>({
    resolver: zodResolver(cashFlowSchema),
    defaultValues: {
      bimbel_id: initialData?.bimbel_id || "",
      bimbel_bank_account_id: initialData?.bimbel_bank_account_id || defaultBankAccountId || "",
      type: initialData?.type || "in",
      category: initialData?.category || "tuition_fee",
      amount: initialData?.amount || 0,
      transaction_date: initialData?.transaction_date
        ? initialData.transaction_date.split("T")[0]
        : todayIso,
      description: initialData?.description || "",
      notes: initialData?.notes || "",
      proof_file: initialData?.proof_file || "",
    },
  });

  const selectedType = watch("type") as CashFlowType;
  const selectedCategory = watch("category");
  const selectedBankAccountId = watch("bimbel_bank_account_id");
  const transactionDate = watch("transaction_date");

  const [displayAmount, setDisplayAmount] = useState<string>(() => {
    return initialData?.amount ? formatRupiahInput(initialData.amount) : "";
  });

  const [isCustomCategory, setIsCustomCategory] = useState<boolean>(() => {
    if (!initialData?.category) return false;
    const allPresets = [...CASH_FLOW_CATEGORIES_IN, ...CASH_FLOW_CATEGORIES_OUT];
    return !allPresets.some((p) => p.value === initialData.category);
  });

  useEffect(() => {
    if (initialData) {
      const dateVal = initialData.transaction_date
        ? initialData.transaction_date.split("T")[0]
        : todayIso;
      reset({
        bimbel_id: initialData.bimbel_id || "",
        bimbel_bank_account_id: initialData.bimbel_bank_account_id || "",
        type: initialData.type,
        category: initialData.category,
        amount: initialData.amount,
        transaction_date: dateVal,
        description: initialData.description || "",
        notes: initialData.notes || "",
        proof_file: initialData.proof_file || "",
      });
      setDisplayAmount(formatRupiahInput(initialData.amount));
    }
  }, [initialData, reset, todayIso]);

  const handleTypeChange = (newType: CashFlowType) => {
    setValue("type", newType, { shouldValidate: true });
    if (newType === "in") {
      setValue("category", "tuition_fee", { shouldValidate: true });
    } else {
      setValue("category", "operational", { shouldValidate: true });
    }
    setIsCustomCategory(false);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const numeric = parseRupiah(rawVal);
    setDisplayAmount(formatRupiahInput(rawVal));
    setValue("amount", numeric, { shouldValidate: true });
  };

  const availableCategories = useMemo(() => {
    return selectedType === "in" ? CASH_FLOW_CATEGORIES_IN : CASH_FLOW_CATEGORIES_OUT;
  }, [selectedType]);

  const categoryOptions: ComboboxOption[] = useMemo(() => {
    return availableCategories.map((c) => ({
      value: c.value,
      label: c.label,
    }));
  }, [availableCategories]);

  const selectedCategoryOption = useMemo(() => {
    if (isCustomCategory) return null;
    return categoryOptions.find((c) => c.value === selectedCategory) || null;
  }, [isCustomCategory, categoryOptions, selectedCategory]);

  const bankAccountOptions: ComboboxOption[] = useMemo(() => {
    return bankAccounts.map((acc) => {
      const isCash = acc.type === "cash";
      const numberPart = acc.account_number ? ` - ${acc.account_number}` : "";
      const typeBadge = isCash ? " (Tunai)" : "";
      return {
        value: acc.id,
        label: `${acc.bank_name}${numberPart} (${acc.account_holder_name})${typeBadge}`,
      };
    });
  }, [bankAccounts]);

  const selectedBankAccountOption = useMemo(() => {
    if (!selectedBankAccountId) {
      return bankAccountOptions[0] || null;
    }
    return (
      bankAccountOptions.find((o) => o.value === selectedBankAccountId) ||
      bankAccountOptions[0] ||
      null
    );
  }, [bankAccountOptions, selectedBankAccountId]);

  useEffect(() => {
    if (!selectedBankAccountId && !initialData && bankAccounts.length > 0) {
      const defaultId = defaultBankAccountId || bankAccounts[0].id;
      setValue("bimbel_bank_account_id", defaultId, { shouldValidate: true });
    }
  }, [bankAccounts, defaultBankAccountId, initialData, selectedBankAccountId, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          {/* Tipe Transaksi (Pemasukan / Pengeluaran) */}
          <div className="md:col-span-2">
            <FormField label="Jenis Arus Kas" required error={errors.type?.message}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-0.5">
                <button
                  type="button"
                  onClick={() => handleTypeChange("in")}
                  className={`flex items-center justify-center gap-2.5 h-10 rounded-xl border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                    selectedType === "in"
                      ? "border-2 border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 shadow-xs"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <ArrowDownLeft className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Pemasukan (Kas Masuk)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange("out")}
                  className={`flex items-center justify-center gap-2.5 h-10 rounded-xl border px-4 text-[13px] font-semibold transition-all cursor-pointer ${
                    selectedType === "out"
                      ? "border-2 border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 shadow-xs"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>Pengeluaran (Kas Keluar)</span>
                </button>
              </div>
            </FormField>
          </div>

          {/* Nominal (Amount) */}
          <FormField label="Nominal Transaksi (Rp)" required error={errors.amount?.message}>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                Rp
              </span>
              <Input
                id="amount"
                type="text"
                value={displayAmount}
                onChange={handleAmountChange}
                placeholder="0"
                className={`h-10 pl-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] font-medium placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.amount ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
            </div>
          </FormField>

          {/* Tanggal Transaksi */}
          <FormField label="Tanggal Transaksi" required error={errors.transaction_date?.message}>
            <DatePickerInput
              id="transaction_date"
              value={transactionDate || todayIso}
              onChange={(val) => setValue("transaction_date", val, { shouldValidate: true })}
              placeholder="YYYY-MM-DD"
              className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
            />
          </FormField>

          {/* Kategori Transaksi (Menggunakan Combobox) */}
          <FormField label="Kategori Transaksi" required error={errors.category?.message}>
            <div className="flex flex-col gap-1.5">
              {!isCustomCategory ? (
                <div className="space-y-1.5">
                  <Combobox<ComboboxOption>
                    items={categoryOptions}
                    value={selectedCategoryOption}
                    onValueChange={(item) => {
                      if (item) {
                        setValue("category", item.value, { shouldValidate: true });
                      }
                    }}
                    itemToStringLabel={(item) => item?.label ?? ""}
                    itemToStringValue={(item) => String(item?.value ?? "")}
                    filter={(item, query) => {
                      const q = query.toLowerCase().trim();
                      if (!q) return true;
                      return item.label.toLowerCase().includes(q);
                    }}
                  >
                    <ComboboxInput
                      placeholder="Cari atau pilih kategori transaksi..."
                      showTrigger
                      className={`h-10 text-[13px] rounded-xl ${
                        errors.category ? "border-red-500" : ""
                      }`}
                    />
                    <ComboboxContent>
                      <ComboboxList>
                        <ComboboxEmpty>Kategori tidak ditemukan</ComboboxEmpty>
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
              ) : (
                <div className="space-y-1.5">
                  <Input
                    type="text"
                    placeholder="Ketik nama kategori transaksi baru..."
                    value={selectedCategory}
                    onChange={(e) => setValue("category", e.target.value, { shouldValidate: true })}
                    className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                      errors.category ? "border-red-500" : ""
                    }`}
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(false);
                        setValue("category", categoryOptions[0]?.value || "tuition_fee", {
                          shouldValidate: true,
                        });
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
                    >
                      Pilih dari daftar kategori bawaan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </FormField>

          {/* Akun Rekening Bank (Menggunakan Combobox) */}
          <FormField label="Akun Rekening Bank / Kas Tunai" error={errors.bimbel_bank_account_id?.message}>
            <Combobox<ComboboxOption>
              items={bankAccountOptions}
              value={selectedBankAccountOption}
              onValueChange={(item) => {
                setValue("bimbel_bank_account_id", item ? item.value : "", {
                  shouldValidate: true,
                });
              }}
              itemToStringLabel={(item) => item?.label ?? ""}
              itemToStringValue={(item) => String(item?.value ?? "")}
              filter={(item, query) => {
                const q = query.toLowerCase().trim();
                if (!q) return true;
                return item.label.toLowerCase().includes(q);
              }}
            >
              <ComboboxInput
                placeholder="Pilih rekening atau kas tunai..."
                showTrigger
                className="h-10 text-[13px] rounded-xl"
              />
              <ComboboxContent>
                <ComboboxList>
                  <ComboboxEmpty>Rekening tidak ditemukan</ComboboxEmpty>
                  <ComboboxCollection>
                    {(item: ComboboxOption) => (
                      <ComboboxItem key={item.value || "__cash__"} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </FormField>

          {/* Keterangan / Deskripsi */}
          <div className="md:col-span-2">
            <FormField label="Keterangan Transaksi" required error={errors.description?.message}>
              <Input
                id="description"
                {...register("description")}
                placeholder="Contoh: Pembayaran Listrik & WiFi Bulan Oktober / Pembelian Spidol & Kertas"
                className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                  errors.description ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
                }`}
              />
            </FormField>
          </div>

          {/* Deskripsi / Catatan Tambahan */}
          <div className="md:col-span-2">
            <FormField label="Deskripsi / Catatan Tambahan" error={errors.notes?.message}>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Deskripsi singkat atau catatan tambahan mengenai transaksi ini..."
                rows={4}
                className="w-full h-28 resize-none text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100"
              />
            </FormField>
          </div>

          {/* Buttons */}
          <div className="md:col-span-2 flex justify-end items-center gap-3 mt-2">
            <Link
              to={backUrl}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500 px-4 text-[13px] font-medium text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white active:scale-[0.98] cursor-pointer"
            >
              Batal
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 gap-2 rounded-xl text-white bg-linear-to-r from-blue-500 to-indigo-500 px-5 text-[13px] font-semibold shadow-[0_4px_12px_rgba(59,130,246,0.35)] hover:brightness-105 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditMode ? "Simpan Perubahan" : "Simpan"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
