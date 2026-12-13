import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  CreditCard,
  Banknote,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  Building2,
} from "lucide-react";
import type { Payroll } from "../../types/payroll.types";
import { usePayPayroll } from "../../hooks/usePayrolls";
import { useBankAccounts } from "@/features/administration/bank-account/hooks/useBankAccount";
import type { BankAccount } from "@/features/administration/bank-account/types/bank-account.types";
import { showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { formatRupiah } from "@/lib/format-price";

export interface PayPayrollModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payroll: Payroll | null;
  onSuccess?: () => void;
}

type BankOption = {
  value: string;
  label: string;
};

export function PayPayrollModal({
  open,
  onOpenChange,
  payroll,
  onSuccess,
}: PayPayrollModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "cash">("transfer");
  const [bankAccountId, setBankAccountId] = useState<string>("");
  const [paymentDate, setPaymentDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState<string>("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  const payMutation = usePayPayroll();
  const { data: bankAccountsResponse } = useBankAccounts({ all: true });

  const bankAccounts = Array.isArray(bankAccountsResponse?.data)
    ? (bankAccountsResponse.data as BankAccount[])
    : [];

  const bankOptions: BankOption[] = useMemo(() => {
    return bankAccounts
      .filter((acc: BankAccount) => {
        // Hanya ambil rekening bank dengan tipe 'transfer'
        const isTransfer = acc.type
          ? acc.type.toLowerCase() === "transfer"
          : acc.bank_name.toLowerCase() !== "cash";
        const isActive = acc.is_active !== false && (acc.is_active as unknown) !== 0;
        return isTransfer && isActive;
      })
      .map((acc: BankAccount) => ({
        value: acc.id,
        label: `${acc.bank_name} - ${acc.account_number || "-"} (${acc.account_holder_name || "Bimbel"})`,
      }));
  }, [bankAccounts]);

  const selectedBankOption = useMemo(() => {
    return bankOptions.find((o) => o.value === bankAccountId) || null;
  }, [bankOptions, bankAccountId]);

  useEffect(() => {
    if (open && payroll) {
      setPaymentMethod(payroll.payment_method || "transfer");
      setBankAccountId(payroll.bimbel_bank_account_id || "");
      setPaymentDate(new Date().toISOString().slice(0, 10));
      setNotes(payroll.notes || "");
      setProofFile(null);
      setProofPreview(null);
    }
  }, [open, payroll]);

  if (!payroll) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp",
        "application/pdf",
      ];
      if (!allowedTypes.includes(file.type)) {
        showErrorAlert("Perhatian", "Format file harus berupa JPG, PNG, WEBP, atau PDF.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        showErrorAlert("Perhatian", "Ukuran bukti pembayaran maksimal 2MB.");
        return;
      }
      setProofFile(file);
      if (file.type.startsWith("image/")) {
        setProofPreview(URL.createObjectURL(file));
      } else {
        setProofPreview(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === "transfer" && !bankAccountId) {
      showErrorAlert(
        "Perhatian",
        "Harap pilih rekening sumber dana bimbel untuk pembayaran transfer."
      );
      return;
    }

    payMutation.mutate(
      {
        id: payroll.id,
        payload: {
          payment_method: paymentMethod,
          bimbel_bank_account_id: paymentMethod === "transfer" ? bankAccountId : null,
          payment_date: paymentDate,
          payment_proof: proofFile,
          notes: notes.trim() || null,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast("Gaji tentor berhasil dibayarkan dan dibukukan ke kas bimbel.");
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMessage =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data
                  ?.message
              : "Terjadi kesalahan saat mencatat pembayaran gaji.";
          showErrorAlert("Gagal", apiMessage || "Gagal mencatat pembayaran gaji.");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader className="pr-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Pembayaran Gaji Tentor
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                  {payroll.payroll_number} • {payroll.tentor?.name}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="-mx-4 no-scrollbar max-h-[65vh] overflow-y-auto px-4 space-y-4">
            {/* Nominal Banner */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/40 p-4 text-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Total yang Dibayarkan (Take Home Pay)
              </span>
              <p className="text-2xl font-black text-emerald-800 dark:text-emerald-300 mt-0.5">
                {formatRupiah(payroll.net_amount)}
              </p>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">
                {payroll.total_sessions} Sesi Mengajar ({payroll.total_hours} Jam)
              </div>
            </div>

            {/* Info Rekening Tentor */}
            {payroll.tentor?.bank_account_number && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                  <Building2 className="h-3.5 w-3.5 text-blue-500" />
                  <span>Rekening Tujuan Tentor:</span>
                </div>
                <p className="font-bold text-slate-900 dark:text-slate-100 pl-5">
                  {payroll.tentor.bank_name || "Bank"}: {payroll.tentor.bank_account_number}
                  {payroll.tentor.bank_account_holder && (
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      {" "}
                      (a.n {payroll.tentor.bank_account_holder})
                    </span>
                  )}
                </p>
              </div>
            )}

            {/* Pilihan Metode Pembayaran */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                Metode Pembayaran <span className="text-rose-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("transfer")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition cursor-pointer ${
                    paymentMethod === "transfer"
                      ? "border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500/80 dark:bg-blue-950/40 dark:text-blue-300 ring-2 ring-blue-500/20"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Transfer Bank</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition cursor-pointer ${
                    paymentMethod === "cash"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-300 ring-2 ring-emerald-500/20"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Banknote className="h-4 w-4" />
                  <span>Kas Tunai</span>
                </button>
              </div>
            </div>

            {/* Rekening Sumber Dana Bimbel (Menggunakan Combobox) */}
            {paymentMethod === "transfer" && (
              <div className="space-y-1.5">
                <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Rekening Sumber Dana Bimbel <span className="text-rose-500">*</span>
                </Label>
                <Combobox<BankOption>
                  items={bankOptions}
                  value={selectedBankOption}
                  onValueChange={(item) => {
                    setBankAccountId(item?.value || "");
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
                    placeholder="Pilih rekening bank sumber..."
                    showTrigger
                    className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      <ComboboxEmpty>Rekening tidak ditemukan</ComboboxEmpty>
                      <ComboboxCollection>
                        {(item: BankOption) => (
                          <ComboboxItem key={item.value} value={item} className="text-xs">
                            {item.label}
                          </ComboboxItem>
                        )}
                      </ComboboxCollection>
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            )}

            {/* Tanggal Pembayaran (Menggunakan DatePickerInput) */}
            <div className="space-y-1.5">
              <Label htmlFor="payment_date" className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                Tanggal Pembayaran <span className="text-rose-500">*</span>
              </Label>
              <DatePickerInput
                id="payment_date"
                value={paymentDate}
                onChange={setPaymentDate}
                placeholder="YYYY-MM-DD"
                className="h-10 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 text-[13px]"
              />
            </div>

            {/* Bukti Transfer */}
            <div className="space-y-1.5">
              <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                Bukti Transfer / Pembayaran (Opsional)
              </Label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Pilih Berkas</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {proofFile && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <span className="truncate max-w-[180px]">{proofFile.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setProofFile(null);
                        setProofPreview(null);
                      }}
                      className="text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
              {proofPreview && (
                <div className="mt-2 relative w-32 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <img src={proofPreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {/* Catatan */}
            <div className="space-y-1.5">
              <Label htmlFor="pay_notes" className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                Catatan Pembayaran (Opsional)
              </Label>
              <Textarea
                id="pay_notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Ditransfer via m-BCA jam 14:30"
                className="w-full text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 text-[13px] rounded-xl cursor-pointer"
                >
                  Batal
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={payMutation.isPending}
              className="h-10 gap-2 text-[13px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition active:scale-[0.98] cursor-pointer"
            >
              {payMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Pembayaran...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Konfirmasi Pembayaran</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
