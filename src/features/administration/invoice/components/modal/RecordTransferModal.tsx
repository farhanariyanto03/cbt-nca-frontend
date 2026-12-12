import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  CreditCard,
  Upload,
  Check,
  Copy,
  Building2,
  AlertCircle,
  Loader2,
  FileCheck,
  X,
  Eye,
  User,
} from "lucide-react";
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

function getInvoiceInstallmentInfo(inv: Invoice) {
  const remaining = Number(inv.remaining_amount ?? inv.total_amount ?? 0);
  const installmentCount = Number(inv.installment_count ?? 0);
  const usedInstallments =
    installmentCount > 1
      ? Array.isArray(inv.payments) && inv.payments.length > 0
        ? inv.payments.filter((p) => p.status === "approved" || p.status === "pending").length
        : Number(inv.paid_amount ?? 0) > 0
          ? 1
          : 0
      : 0;
  const remainingInstallments = installmentCount > 1 ? Math.max(1, installmentCount - usedInstallments) : 1;
  const suggested =
    installmentCount > 1 && remainingInstallments > 1
      ? Math.ceil(remaining / remainingInstallments)
      : remaining;
  return { remaining, installmentCount, remainingInstallments, suggested };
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

  // Fetch bimbel bank accounts with active status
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

  const updateBatchItemAmount = (invoiceId: string, nextVal: number) => {
    setItemAmounts((prev) => {
      const next = { ...prev, [invoiceId]: nextVal };
      const nextTotal = invoices.reduce((sum, inv) => sum + Number(next[inv.id] ?? 0), 0);
      setPaidAmountText(formatRupiahInput(nextTotal));
      return next;
    });
  };
  const [paymentDate, setPaymentDate] = useState<string>(todayStr);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState<string>("");
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Automatically select first account if user hasn't explicitly selected one
  const activeBankId = selectedBankId || (bankAccounts.length > 0 ? bankAccounts[0].id : "");

  const submitMutation = useSubmitPayment();

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleCopy = (accountNumber?: string | null) => {
    if (!accountNumber) return;
    navigator.clipboard.writeText(accountNumber);
    setCopiedAccount(accountNumber);
    setTimeout(() => {
      setCopiedAccount(null);
    }, 2000);
  };

  const validateAndSetFile = (file: File) => {
    setFileError(null);
    // Max 5MB
    if (file.size > 5 * 1024 * 1024) {
      setFileError("Ukuran file bukti pembayaran melebihi batas 5MB.");
      setProofFile(null);
      setPreviewUrl(null);
      return;
    }
    setProofFile(file);
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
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
    }
    if (!isBatch && paidAmount > totalAmount) {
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

    // Tampilkan konfirmasi sebelum submit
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4 min-h-0 flex-1">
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

      <div className="-mx-2 sm:-mx-4 px-2 sm:px-4 no-scrollbar flex-1 min-h-0 overflow-y-auto space-y-4 sm:space-y-5">
        {/* 1. Ringkasan Tagihan Banner */}
        <div className="flex flex-col gap-3 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1 w-full sm:w-auto">
              {isBatch ? (
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="inline-flex items-center rounded-lg bg-blue-600 text-white px-2.5 py-0.5 text-xs font-bold">
                    {invoices.length} Tagihan Dipilih
                  </span>
                  {uniqueStudentNames.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                      <User className="h-3.5 w-3.5" />
                      {uniqueStudentNames.join(", ")}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    {primaryInvoice.invoice_number}
                  </span>
                  {studentName && (
                    <>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                        <User className="h-3.5 w-3.5" />
                        {studentName}
                      </span>
                    </>
                  )}
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {primaryInvoice.title}
                  </span>
                </div>
              )}
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pastikan mentransfer sesuai nominal yang tertera agar verifikasi berjalan cepat.
                {!isBatch && primaryInvoice.installment_count ? (
                  <span className="ml-1 font-semibold text-blue-700 dark:text-blue-300">
                    (Maksimal {primaryInvoice.installment_count}x cicilan)
                  </span>
                ) : null}
              </p>
            </div>
            <div className="text-center sm:text-right shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 block mb-0.5">
                {!isBatch && Number(primaryInvoice.paid_amount ?? 0) > 0
                  ? "Sisa Harus Ditransfer"
                  : "Total Harus Ditransfer"}
              </span>
              <span className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-400">
                {formatRupiah(totalAmount)}
              </span>
              {!isBatch && Number(primaryInvoice.paid_amount ?? 0) > 0 && (
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Sudah dibayar {formatRupiah(primaryInvoice.paid_amount ?? 0)} dari{" "}
                  {formatRupiah(primaryInvoice.total_amount)}
                </span>
              )}
            </div>
          </div>

          {isBatch && (
            <div className="max-h-44 overflow-y-auto rounded-xl border border-blue-100 dark:border-blue-900/40 bg-white/80 dark:bg-slate-900/70 divide-y divide-slate-100 dark:divide-slate-800">
              {invoices.map((inv) => {
                const info = getInvoiceInstallmentInfo(inv);
                const currentAmt = Number(itemAmounts[inv.id] ?? info.suggested);
                const canInstallment = info.installmentCount > 1 && info.remainingInstallments > 1;
                return (
                  <div
                    key={inv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                        {inv.invoice_number}
                      </span>
                      {inv.profile?.name && (
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          • {inv.profile.name}
                        </span>
                      )}
                      {inv.billing_period && (
                        <span className="text-[10px] rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-500 dark:text-slate-400 shrink-0">
                          {inv.billing_period}
                        </span>
                      )}
                      {canInstallment && (
                        <span className="text-[10px] rounded bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 font-semibold text-sky-700 dark:text-sky-300 shrink-0">
                          Maks. {info.installmentCount}x cicil
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      {canInstallment && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateBatchItemAmount(inv.id, info.suggested)}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border transition cursor-pointer ${
                              currentAmt === info.suggested
                                ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
                                : "border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50"
                            }`}
                          >
                            Cicilan ({formatRupiah(info.suggested)})
                          </button>
                          <button
                            type="button"
                            onClick={() => updateBatchItemAmount(inv.id, info.remaining)}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border transition cursor-pointer ${
                              currentAmt === info.remaining
                                ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                : "border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50"
                            }`}
                          >
                            Lunas ({formatRupiah(info.remaining)})
                          </button>
                        </div>
                      )}
                      <span className="font-bold text-slate-800 dark:text-slate-100 shrink-0">
                        {formatRupiah(currentAmt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Rekening Tujuan Bimbel */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
              1. Pilih Rekening Tujuan Bimbel
            </span>
            <span className="text-[11px] text-slate-400">Klik rekening tujuan</span>
          </div>

          {isLoadingBanks ? (
            <div className="p-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
              Memuat rekening bimbel...
            </div>
          ) : bankAccounts.length === 0 ? (
            <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Belum ada nomor rekening aktif dari bimbel. Silakan hubungi admin bimbel Anda.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bankAccounts.map((account: BankAccount) => {
                const isSelected = activeBankId === account.id;
                const isCopied = copiedAccount === account.account_number;

                return (
                  <div
                    key={account.id}
                    onClick={() => setSelectedBankId(account.id)}
                    className={`relative cursor-pointer rounded-2xl border p-3.5 transition-all text-left ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20 shadow-xs"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center rounded-lg bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white uppercase tracking-wider">
                        {account.bank_name}
                      </span>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                        {account.account_number}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(account.account_number);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-950 transition cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span className="text-emerald-600">Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                      a.n. {account.account_holder_name}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Formulir Data Transfer & Bukti */}
        <div className="flex flex-col gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center sm:text-left">
            2. Konfirmasi Data Transfer Anda
          </span>

          {/* Data Rekening Pengirim */}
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

          {/* Nominal & Tanggal */}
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
                    const formatted = formatRupiahInput(e.target.value);
                    setPaidAmountText(formatted);
                  }}
                  className={`h-10 pl-9 text-xs font-bold rounded-xl text-slate-900 dark:text-slate-100 ${
                    isAmountReadOnly || isBatch ? "bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed" : ""
                  }`}
                />
              </div>
              {!isBatch && installmentCount > 1 && remainingInstallments > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setPaidAmountText(formatRupiahInput(suggestedInstallmentAmount))}
                    className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 px-2 py-1 text-[10.5px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition cursor-pointer"
                  >
                    Cicilan ({formatRupiah(suggestedInstallmentAmount)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidAmountText(formatRupiahInput(totalAmount))}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-[10.5px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Bayar Lunas ({formatRupiah(totalAmount)})
                  </button>
                </div>
              )}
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

          {/* Upload Dropzone & Catatan Tambahan (Side by Side) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 pt-1">
            {/* File Dropzone */}
            <div className="lg:col-span-6 flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unggah Bukti Struk / Transfer <span className="text-rose-500">*</span>
              </Label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/jpg, application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {proofFile ? (
                <div className="relative h-[175px] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 flex items-center justify-center group shadow-xs">
                  {previewUrl ? (
                    <>
                      {/* Blurred backdrop image for rich aesthetic */}
                      <img
                        src={previewUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full object-cover blur-md opacity-35 scale-105 pointer-events-none"
                      />
                      {/* Crisp focused preview image */}
                      <img
                        src={previewUrl}
                        alt="Bukti Transfer"
                        className="relative z-10 max-h-[175px] max-w-full object-contain p-2 drop-shadow-md rounded-xl transition duration-200"
                      />
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-4 text-center z-10">
                      <div className="h-12 w-12 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                        <FileCheck className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-bold text-white max-w-[200px] truncate">
                        {proofFile.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {(proofFile.size / 1024).toFixed(1)} KB (Dokumen PDF)
                      </span>
                    </div>
                  )}

                  {/* Top action buttons: View Full Image & Delete */}
                  <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
                    {previewUrl && (
                      <button
                        type="button"
                        title="Lihat Foto Penuh"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(previewUrl, "_blank");
                        }}
                        className="h-7 w-7 rounded-lg bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer border border-white/10 shadow-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      title="Hapus Berkas"
                      onClick={(e) => {
                        e.stopPropagation();
                        setProofFile(null);
                        setPreviewUrl(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="h-7 w-7 rounded-lg bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer border border-white/10 shadow-xs"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Bottom glassmorphic info bar */}
                  <div className="absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black/90 via-black/55 to-transparent p-3 pt-6 flex items-center justify-between text-white rounded-b-2xl">
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="text-xs font-bold truncate text-slate-100 max-w-[170px] sm:max-w-[220px]">
                        {proofFile.name}
                      </span>
                      <span className="text-[10.5px] text-slate-300 font-medium">
                        {(proofFile.size / 1024).toFixed(1)} KB
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/35 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 transition cursor-pointer shadow-xs shrink-0 active:scale-95"
                    >
                      <Upload className="h-3 w-3" />
                      <span>Ganti Berkas</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex flex-col items-center justify-center h-[175px] p-4 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 text-center ${
                    isDragOver
                      ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 ring-2 ring-blue-400/20"
                      : "border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 hover:border-blue-400 hover:bg-blue-50/20 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center">
                      <Upload className="h-5 w-5" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Tarik & letakkan foto di sini
                      </p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium underline mt-0.5">
                        atau klik untuk memilih file
                      </p>
                    </div>
                    <p className="text-[10.5px] text-slate-400 font-normal">
                      Format JPG, PNG, atau PDF (Maks. 5 MB)
                    </p>
                  </div>
                </div>
              )}

              {fileError && (
                <div className="mt-1 flex items-start gap-1.5 p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-[11px]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>

            {/* Catatan Tambahan */}
            <div className="lg:col-span-6 flex flex-col gap-1.5">
              <Label htmlFor="notes" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Catatan Tambahan (Opsional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Tuliskan nomor referensi bank atau keterangan tambahan jika ada..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="flex-1 h-[175px] resize-none text-xs rounded-2xl p-3 border-slate-200 dark:border-slate-800"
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
      <DialogContent className="w-[calc(100%-1rem)] max-h-[92dvh] flex flex-col overflow-hidden sm:max-w-3xl md:max-w-4xl p-4 sm:p-6">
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

