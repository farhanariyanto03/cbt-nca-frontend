import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Lock,
  Tag,
  Wallet,
  Building2,
  FileText,
} from "lucide-react";
import type { CashFlow } from "../../types/cash-flow.types";
import { getCategoryLabel } from "../../types/cash-flow.types";
import { formatRupiah } from "@/lib/format-price";

interface CashFlowDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: CashFlow | null;
}

export function CashFlowDetailModal({
  open,
  onOpenChange,
  item,
}: CashFlowDetailModalProps) {
  if (!item) return null;

  const isIncome = item.type === "in";
  const isLocked = Boolean(item.reference_id || item.reference_type);

  const formattedDate = () => {
    try {
      const clean = item.transaction_date.includes("T")
        ? item.transaction_date
        : item.transaction_date.replace(" ", "T");
      const d = new Date(clean);
      return d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return item.transaction_date;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm ${
                isIncome ? "bg-emerald-500" : "bg-rose-500"
              }`}
            >
              {isIncome ? (
                <ArrowDownLeft className="h-6 w-6 stroke-[2.5]" />
              ) : (
                <ArrowUpRight className="h-6 w-6 stroke-[2.5]" />
              )}
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Detail Mutasi Arus Kas
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Informasi lengkap catatan mutasi transaksi keuangan
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Lock Info Banner */}
        {isLocked && (
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 p-3 text-xs text-blue-800 dark:text-blue-300">
            <Lock className="h-4 w-4 mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold">Transaksi Otomatis dari Pembayaran Tagihan</p>
              <p className="text-[11px] text-blue-700/80 dark:text-blue-300/80 mt-0.5">
                Data mutasi ini terhubung langsung dengan modul invoice tagihan siswa. Transaksi terkunci dan tidak dapat diubah atau dihapus secara manual.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4 py-2">
          {/* Nominal Display */}
          <div
            className={`rounded-2xl p-4 text-center border ${
              isIncome
                ? "bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40"
                : "bg-rose-50/50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40"
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {isIncome ? "Pemasukan (Kas Masuk)" : "Pengeluaran (Kas Keluar)"}
            </span>
            <h2
              className={`text-3xl font-extrabold tracking-tight mt-1 ${
                isIncome
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {isIncome ? "+" : "-"} {formatRupiah(item.amount)}
            </h2>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            {/* Tanggal */}
            <div className="col-span-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-semibold text-slate-400 text-[11px] uppercase">
                <Calendar className="h-3.5 w-3.5" />
                Tanggal & Waktu
              </span>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {formattedDate()}
              </p>
            </div>

            {/* Kategori */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-semibold text-slate-400 text-[11px] uppercase">
                <Tag className="h-3.5 w-3.5" />
                Kategori
              </span>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {getCategoryLabel(item.category)}
              </p>
            </div>

            {/* Akun Bank / Kas */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-semibold text-slate-400 text-[11px] uppercase">
                {item.bank_account ? (
                  <Building2 className="h-3.5 w-3.5" />
                ) : (
                  <Wallet className="h-3.5 w-3.5" />
                )}
                Rekening / Kas
              </span>
              <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                {item.bank_account
                  ? `${item.bank_account.bank_name} - ${item.bank_account.account_number}`
                  : "Kas Tunai"}
              </p>
            </div>

            {/* Keterangan */}
            <div className="col-span-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-semibold text-slate-400 text-[11px] uppercase">
                <FileText className="h-3.5 w-3.5" />
                Keterangan
              </span>
              <p className="mt-1 text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {item.description}
              </p>
            </div>

            {/* Catatan if any */}
            {item.notes && (
              <div className="col-span-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1.5 font-semibold text-slate-400 text-[11px] uppercase">
                  <FileText className="h-3.5 w-3.5" />
                  Catatan Tambahan
                </span>
                <p className="mt-1 text-slate-600 dark:text-slate-300 italic">
                  {item.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto rounded-xl text-xs font-semibold cursor-pointer"
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
