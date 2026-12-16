import { useState, useMemo, useCallback } from "react";
import { CreditCard, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DatePickerInput } from "@/components/ui/date-picker";
import { formatRupiah, parseRupiah, formatRupiahInput } from "@/lib/format-price";
import type { Invoice } from "../../types/invoice.types";
import type { BankAccount } from "@/features/administration/bank-account/types/bank-account.types";
import { useSubmitPayment } from "../../hooks/useInvoices";
import { useBankAccounts } from "@/features/administration/bank-account/hooks/useBankAccount";
import { showConfirmation, showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { TransferInvoiceSummary } from "./TransferInvoiceSummary";
import { getInvoiceInstallmentInfo } from "./transfer-modal.helpers";
import { TransferBankSelector } from "./TransferBankSelector";
import { TransferProofUpload } from "./TransferProofUpload";

export interface RecordTransferModalProps {
  open?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  invoice?: Invoice | null;
  invoices?: Invoice[];
  onSuccess?: () => void;
  isAmountReadOnly?: boolean;
}

interface RecordTransferFormProps {
  invoices: Invoice[];
  onClose: () => void;
  onSuccess?: () => void;
  isAmountReadOnly?: boolean;
}

function RecordTransferForm({
  invoices,
  onClose,
  onSuccess,
  isAmountReadOnly = false,
}: RecordTransferFormProps) {
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const primaryInvoice = invoices[0];
  const isBatch = invoices.length > 1;
  const singleInfo = useMemo(
    () => getInvoiceInstallmentInfo(primaryInvoice),
    [primaryInvoice]
  );

  const [itemAmounts, setItemAmounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    invoices.forEach((inv) => {
      initial[inv.id] = getInvoiceInstallmentInfo(inv).suggested;
    });
    return initial;
  });

  const batchTotalAmount = useMemo(
    () => invoices.reduce((sum, inv) => sum + Number(itemAmounts[inv.id] ?? 0), 0),
    [invoices, itemAmounts]
  );

  const totalAmount = isBatch ? batchTotalAmount : singleInfo.remaining;
  const installmentCount = !isBatch ? singleInfo.installmentCount : 0;
  const remainingInstallments = !isBatch ? singleInfo.remainingInstallments : 1;
  const suggestedInstallmentAmount = !isBatch ? singleInfo.suggested : batchTotalAmount;

  const uniqueStudentNames = useMemo(
    () =>
      Array.from(
        new Set(
          invoices
            .map((inv) => inv.profile?.name || inv.student?.name || "")
            .filter(Boolean)
        )
      ),
    [invoices]
  );
  const studentName = uniqueStudentNames.length === 1 ? uniqueStudentNames[0] : "";

  const { data: bankAccountsResponse, isLoading: isLoadingBanks } = useBankAccounts({
    is_active: 1,
    all: true,
  });

  const bankAccounts: BankAccount[] = useMemo(() => {
    if (!bankAccountsResponse?.data || !Array.isArray(bankAccountsResponse.data)) {
      return [];
    }
    return bankAccountsResponse.data.filter(
      (b: BankAccount) =>
        (b.is_active === true || (b.is_active as unknown) === 1) &&
        b.type !== "cash"
    );
  }, [bankAccountsResponse]);

  const [selectedBankId, setSelectedBankId] = useState<string>("");
  const [bankSender, setBankSender] = useState<string>("");
  const [accountSenderName, setAccountSenderName] = useState<string>(studentName);
  const [paidAmountText, setPaidAmountText] = useState<string>(() =>
    formatRupiahInput(isBatch ? batchTotalAmount : suggestedInstallmentAmount)
  );
  const [paymentDate, setPaymentDate] = useState<string>(todayStr);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [notes, setNotes] = useState<string>("");

  const activeBankId = selectedBankId || (bankAccounts.length > 0 ? bankAccounts[0].id : "");
  const submitMutation = useSubmitPayment();

  const updateBatchItemAmount = (invoiceId: string, nextVal: number) => {
    setItemAmounts((prev) => {
      const next = { ...prev, [invoiceId]: nextVal };
      const nextTotal = invoices.reduce((sum, inv) => sum + Number(next[inv.id] ?? 0), 0);
      setPaidAmountText(formatRupiahInput(nextTotal));
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!activeBankId) {
      showErrorAlert("Perhatian", "Pilih rekening tujuan transfer bimbel.");
      return;
    }
    if (!bankSender.trim()) {
      showErrorAlert("Perhatian", "Masukkan nama bank pengirim Anda.");
      return;
    }
    if (!accountSenderName.trim()) {
      showErrorAlert("Perhatian", "Masukkan nama pemilik rekening pengirim.");
      return;
    }

    const paidAmount = parseRupiah(paidAmountText);
    if (!paidAmount || paidAmount <= 0) {
      showErrorAlert("Perhatian", "Nominal pembayaran tidak valid.");
      return;
    }
    if (isBatch) {
      for (const inv of invoices) {
        const invAmt = Number(itemAmounts[inv.id] ?? 0);
        const invRemaining = getInvoiceInstallmentInfo(inv).remaining;
        if (!invAmt || invAmt <= 0) {
          showErrorAlert("Nominal Tidak Valid", `Nominal untuk tagihan ${inv.invoice_number} harus lebih dari 0.`);
          return;
        }
        if (invAmt > invRemaining) {
          showErrorAlert(
            "Nominal Melebihi Sisa",
            `Nominal untuk tagihan ${inv.invoice_number} tidak boleh melebihi sisa (${formatRupiah(invRemaining)}).`
          );
          return;
        }
      }
      if (paidAmount < totalAmount) {
        showErrorAlert(
          "Nominal Kurang",
          `Nominal pembayaran gabungan minimal harus sesuai total tagihan yang dipilih (${formatRupiah(totalAmount)}).`
        );
        return;
      }
    } else if (paidAmount > totalAmount) {
      showErrorAlert(
        "Nominal Melebihi Sisa",
        `Nominal pembayaran tidak boleh melebihi sisa tagihan (${formatRupiah(totalAmount)}).`
      );
      return;
    }
    if (!paymentDate) {
      showErrorAlert("Perhatian", "Tanggal transfer wajib diisi.");
      return;
    }
    if (!proofFile) {
      showErrorAlert("Perhatian", "Harap unggah foto bukti struk transfer.");
      return;
    }

    const confirm = await showConfirmation(
      "Kirim Bukti Pembayaran?",
      isBatch
        ? `Apakah Anda yakin data transfer sebesar ${formatRupiah(paidAmount)} untuk ${invoices.length} tagihan sekaligus sudah benar?`
        : `Apakah Anda yakin data transfer sebesar ${formatRupiah(paidAmount)} untuk tagihan ${primaryInvoice.invoice_number} sudah benar?`,
      "Ya, Kirim",
      "Batal",
      "question"
    );

    if (!confirm.isConfirmed) return;

    submitMutation.mutate(
      {
        ...(isBatch
          ? {
              items: invoices.map((inv) => ({
                invoice_id: inv.id,
                paid_amount: Number(itemAmounts[inv.id] ?? getInvoiceInstallmentInfo(inv).remaining),
              })),
            }
          : { invoice_id: primaryInvoice.id }),
        bimbel_bank_account_id: activeBankId,
        payment_method: "manual_transfer",
        paid_amount: paidAmount,
        bank_sender: bankSender,
        account_sender_name: accountSenderName,
        payment_date: paymentDate,
        proof_file: proofFile,
        notes: notes || undefined,
      },
      {
        onSuccess: () => {
          showSuccessToast("Bukti pembayaran berhasil dikirim!");
          onClose();
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMsg =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          showErrorAlert("Gagal Mengirim Bukti", apiMsg || "Terjadi kesalahan saat mengunggah bukti pembayaran.");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
      <DialogHeader className="text-left shrink-0 pr-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
              Pembayaran Tagihan Transfer
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Transfer ke rekening bimbel & konfirmasi bukti pembayaran
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="-mx-2 sm:-mx-4 px-2 sm:px-4 max-h-[62dvh] sm:max-h-[65dvh] overflow-y-auto space-y-4 sm:space-y-5">
        <TransferInvoiceSummary
          invoices={invoices}
          isBatch={isBatch}
          totalAmount={isBatch ? batchTotalAmount : parseRupiah(paidAmountText) || 0}
          uniqueStudentNames={uniqueStudentNames}
          itemAmounts={itemAmounts}
          onUpdateBatchItemAmount={updateBatchItemAmount}
        />

        <TransferBankSelector
          bankAccounts={bankAccounts}
          activeBankId={activeBankId}
          isLoading={isLoadingBanks}
          onSelectBank={setSelectedBankId}
        />

        {/* Formulir Data Transfer & Bukti */}
        <div className="flex flex-col gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center sm:text-left">
            2. Konfirmasi Data Transfer Anda
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bank_sender" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bank Pengirim <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="bank_sender"
                required
                placeholder="Contoh: BCA / BRI / Mandiri"
                value={bankSender}
                onChange={(e) => setBankSender(e.target.value)}
                className="h-10 text-xs rounded-xl"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="account_sender_name" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nama Pemilik Rekening Pengirim <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="account_sender_name"
                required
                placeholder="Contoh: John Doe"
                value={accountSenderName}
                onChange={(e) => setAccountSenderName(e.target.value)}
                className="h-10 text-xs rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="paid_amount" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nominal Ditransfer (Rp) <span className="text-rose-500">*</span>
              </Label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-slate-400 select-none pointer-events-none">
                  Rp
                </span>
                <Input
                  readOnly={isAmountReadOnly || isBatch}
                  id="paid_amount"
                  type="text"
                  required
                  placeholder="0"
                  value={paidAmountText}
                  onChange={(e) => {
                    if (isAmountReadOnly || isBatch) return;
                    setPaidAmountText(formatRupiahInput(e.target.value));
                  }}
                  className={`h-10 pl-9 text-xs font-bold rounded-xl text-slate-900 dark:text-slate-100 ${
                    isAmountReadOnly || isBatch ? "bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed" : ""
                  }`}
                />
              </div>
              {!isBatch && installmentCount > 1 && remainingInstallments > 1 && (() => {
                const currentVal = parseRupiah(paidAmountText);
                const isCicilan = currentVal === suggestedInstallmentAmount;
                const isLunas = currentVal === totalAmount;
                return (
                  <div className="space-y-1.5 pt-0.5">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tagihan ini bisa dicicil ({installmentCount}x). Pilih bayar cicilan atau langsung lunas:
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPaidAmountText(formatRupiahInput(suggestedInstallmentAmount))}
                        className={`rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition cursor-pointer ${
                          isCicilan
                            ? "border-sky-600 bg-sky-600 text-white shadow-2xs"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {isCicilan ? "✓ " : ""}Cicilan ({formatRupiah(suggestedInstallmentAmount)})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaidAmountText(formatRupiahInput(totalAmount))}
                        className={`rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition cursor-pointer ${
                          isLunas
                            ? "border-blue-600 bg-blue-600 text-white shadow-2xs"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {isLunas ? "✓ " : ""}Bayar Lunas ({formatRupiah(totalAmount)})
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="payment_date" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tanggal Transfer <span className="text-rose-500">*</span>
              </Label>
              <DatePickerInput
                id="payment_date"
                value={paymentDate}
                onChange={(val) => setPaymentDate(val)}
                placeholder="YYYY-MM-DD"
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-1">
            <TransferProofUpload proofFile={proofFile} onChangeFile={setProofFile} />

            <div className="lg:col-span-6 flex flex-col gap-1.5">
              <Label htmlFor="notes" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Catatan Tambahan (Opsional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Misal: Pembayaran SPP bulan ini atas nama..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="text-xs rounded-2xl resize-none min-h-[175px] p-3"
              />
            </div>
          </div>
        </div>
      </div>

      <DialogFooter className="shrink-0 flex-col-reverse sm:flex-row gap-2 sm:gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          disabled={submitMutation.isPending}
          onClick={onClose}
          className="w-full sm:w-auto justify-center whitespace-nowrap rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={!activeBankId || !proofFile || submitMutation.isPending}
          className="w-full sm:w-auto justify-center whitespace-nowrap inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-[0.98] disabled:opacity-50"
        >
          {submitMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengirim Bukti...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Kirim Pembayaran
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RecordTransferModal({
  open,
  isOpen,
  onOpenChange,
  onClose,
  invoice,
  invoices,
  onSuccess,
  isAmountReadOnly,
}: RecordTransferModalProps) {
  const isModalOpen = Boolean(open ?? isOpen);

  const handleModalClose = useCallback(() => {
    onOpenChange?.(false);
    onClose?.();
  }, [onOpenChange, onClose]);

  const targetInvoices = useMemo(
    () => (invoices && invoices.length > 0 ? invoices : invoice ? [invoice] : []),
    [invoices, invoice]
  );

  if (targetInvoices.length === 0) return null;

  const formKey = targetInvoices.map((inv) => inv.id).join(",");

  return (
    <Dialog open={isModalOpen} onOpenChange={(val) => !val && handleModalClose()}>
      <DialogContent className="w-[calc(100%-1rem)] sm:max-w-3xl md:max-w-4xl p-4 sm:p-6">
        <RecordTransferForm
          key={formKey}
          invoices={targetInvoices}
          onClose={handleModalClose}
          onSuccess={onSuccess}
          isAmountReadOnly={isAmountReadOnly}
        />
      </DialogContent>
    </Dialog>
  );
}

export default RecordTransferModal;
