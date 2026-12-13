import { useState } from "react";
import { AlertCircle, Building2, Check, Copy } from "lucide-react";
import type { BankAccount } from "@/features/administration/bank-account/types/bank-account.types";

interface TransferBankSelectorProps {
  bankAccounts: BankAccount[];
  activeBankId: string;
  isLoading: boolean;
  onSelectBank: (bankId: string) => void;
}

export function TransferBankSelector({
  bankAccounts,
  activeBankId,
  isLoading,
  onSelectBank,
}: TransferBankSelectorProps) {
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  const handleCopy = (accountNumber?: string | null) => {
    if (!accountNumber) return;
    navigator.clipboard.writeText(accountNumber);
    setCopiedAccount(accountNumber);
    setTimeout(() => setCopiedAccount(null), 2000);
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
          1. Pilih Rekening Tujuan Bimbel
        </span>
        <span className="text-[11px] text-slate-400">Klik rekening tujuan</span>
      </div>

      {isLoading ? (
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
                onClick={() => onSelectBank(account.id)}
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
  );
}
