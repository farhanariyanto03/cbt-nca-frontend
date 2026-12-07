import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Wallet, Loader2, Save, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  bankAccountSchema,
  type BankAccountFormValues,
} from "../../schemas/bank-account.schema";
import type { BankAccount } from "../../types/bank-account.types";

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

export interface BankAccountFormProps {
  initialData?: BankAccount | null;
  onSubmit: (values: BankAccountFormValues) => void;
  isPending: boolean;
  isEditMode?: boolean;
  backUrl?: string;
}

export function BankAccountForm({
  initialData,
  onSubmit,
  isPending,
  isEditMode = false,
  backUrl = "/administrasi/bank-account",
}: BankAccountFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: {
      bimbel_id: initialData?.bimbel_id || "",
      type: (initialData?.type as "transfer" | "cash") || "transfer",
      bank_name: initialData?.bank_name || "",
      account_number: initialData?.account_number || "",
      account_holder_name: initialData?.account_holder_name || "",
      is_active: initialData?.is_active ?? true,
      notes: initialData?.notes || "",
    },
  });

  const isActive = watch("is_active");
  const currentType = watch("type") || "transfer";

  useEffect(() => {
    if (initialData) {
      reset({
        bimbel_id: initialData.bimbel_id || "",
        type: (initialData.type as "transfer" | "cash") || "transfer",
        bank_name: initialData.bank_name || "",
        account_number: initialData.account_number || "",
        account_holder_name: initialData.account_holder_name || "",
        is_active: initialData.is_active ?? true,
        notes: initialData.notes || "",
      });
    }
  }, [initialData, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5 px-6 py-5">
          {/* Tipe Akun (Transfer Bank vs Kas Tunai) */}
          <div className="md:col-span-2">
            <FormField label="Tipe Akun" required error={errors.type?.message}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue("type", "transfer", { shouldValidate: true })}
                  className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    currentType === "transfer"
                      ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 ring-2 ring-blue-400/20 shadow-xs"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      currentType === "transfer"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-slate-900 dark:text-slate-100">
                        Transfer Bank
                      </span>
                      {currentType === "transfer" && (
                        <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/60 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                          Dipilih
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Rekening bank bimbel untuk transfer online atau ATM siswa
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setValue("type", "cash", { shouldValidate: true });
                  }}
                  className={`flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    currentType === "cash"
                      ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-100 ring-2 ring-amber-400/20 shadow-xs"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      currentType === "cash"
                        ? "bg-amber-600 text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold text-slate-900 dark:text-slate-100">
                        Kas Tunai (Cash)
                      </span>
                      {currentType === "cash" && (
                        <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          Dipilih
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Penerimaan uang tunai di kasir tanpa keharusan nomor rekening
                    </p>
                  </div>
                </button>
              </div>
            </FormField>
          </div>

          {/* Nama Bank / Kas */}
          <FormField
            label={currentType === "cash" ? "Nama Akun Kas" : "Nama Bank"}
            required
            error={errors.bank_name?.message}
          >
            <Input
              id="bank_name"
              {...register("bank_name")}
              placeholder={
                currentType === "cash"
                  ? "Contoh: Kasir Utama / Kas Operasional / Brankas..."
                  : "Contoh: BCA / Mandiri / BNI / BRI..."
              }
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.bank_name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </FormField>

          {/* Nomor Rekening */}
          <FormField
            label={currentType === "cash" ? "Nomor Rekening / Kode Kas (Opsional)" : "Nomor Rekening"}
            required={currentType === "transfer"}
            error={errors.account_number?.message}
          >
            <Input
              id="account_number"
              {...register("account_number")}
              placeholder={
                currentType === "cash"
                  ? "Opsional (contoh: KAS-01 atau kosongkan)..."
                  : "Contoh: 1234567890..."
              }
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.account_number ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </FormField>

          {/* Nama Pemilik Rekening / Pemegang Kas */}
          <FormField
            label={
              currentType === "cash"
                ? "Nama Pemegang Kas / Penanggung Jawab"
                : "Nama Pemilik Rekening (Atas Nama)"
            }
            required
            error={errors.account_holder_name?.message}
          >
            <Input
              id="account_holder_name"
              {...register("account_holder_name")}
              placeholder={
                currentType === "cash"
                  ? "Contoh: Kasir Bimbel / Bendahara Operasional..."
                  : "Contoh: PT Natexa Prestasi / Budi Santoso..."
              }
              className={`h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[13px] placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:ring-1 focus-visible:ring-blue-100 ${
                errors.account_holder_name ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100" : ""
              }`}
            />
          </FormField>

          {/* Status Rekening */}
          <FormField label="Status Rekening" required error={errors.is_active?.message}>
            <div className="flex flex-wrap gap-2 h-10 items-center">
              {([
                { value: true, label: "Aktif", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
                { value: false, label: "Nonaktif", color: "#ef4444", bg: "rgba(239,68,68,0.1)" },
              ] as const).map((s) => {
                const isSelected = isActive === s.value;
                return (
                  <button
                    key={String(s.value)}
                    type="button"
                    onClick={() => setValue("is_active", s.value, { shouldValidate: true })}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "border-2 text-slate-800 dark:text-slate-100"
                        : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                    }`}
                    style={isSelected ? { borderColor: s.color, background: s.bg, color: s.color } : {}}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: isSelected ? s.color : "#cbd5e1" }}
                    />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </FormField>

          {/* Deskripsi / Catatan */}
          <div className="md:col-span-2">
            <FormField label="Deskripsi / Catatan" error={errors.notes?.message}>
              <Textarea
                id="notes"
                {...register("notes")}
                placeholder="Deskripsi singkat atau catatan tambahan mengenai rekening / kas ini..."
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
