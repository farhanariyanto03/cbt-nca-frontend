import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Banknote,
  Loader2,
  User,
  CheckCircle2,
} from "lucide-react";
import type { Invoice } from "../../types/invoice.types";
import { useRecordCashPayment } from "../../hooks/useInvoices";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";
import {
  showSuccessToast,
  showErrorAlert,
  showConfirmation,
} from "@/components/ui/sweet-alert";

interface RecordCashModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
  onSuccess?: () => void;
}

interface RecordCashFormProps {
  invoice: Invoice;
  onClose: () => void;
  onSuccess?: () => void;
}

function RecordCashForm({ invoice, onClose, onSuccess }: RecordCashFormProps) {
  const [paidAmountInput, setPaidAmountInput] = useState<string>(() =>
    formatRupiahInput(invoice.total_amount)
  );
  const [notes, setNotes] = useState<string>(
    "Pembayaran tunai diterima langsung di kantor administrasi bimbel"
  );

  const cashMutation = useRecordCashPayment();
  const numericPaidAmount = parseRupiah(paidAmountInput);
  const studentName = invoice.profile?.name || invoice.student?.name || "Siswa";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!numericPaidAmount || numericPaidAmount <= 0) {
      showErrorAlert("Perhatian", "Nominal pembayaran tunai harus lebih dari 0.");
      return;
    }

    const confirm = await showConfirmation(
      "Konfirmasi Pembayaran Tunai",
      `Apakah Anda yakin ingin mencatat pembayaran tunai sebesar ${formatRupiah(numericPaidAmount)} untuk tagihan ${invoice.invoice_number}? Status tagihan akan berubah menjadi Lunas.`,
      "Ya, Konfirmasi Lunas",
      "Batal",
      "question"
    );

    if (confirm.isConfirmed) {
      cashMutation.mutate(
        {
          invoice_id: invoice.id,
          paid_amount: numericPaidAmount,
          notes: notes || undefined,
        },
        {
          onSuccess: () => {
            showSuccessToast(
              `Pembayaran tunai sebesar ${formatRupiah(numericPaidAmount)} untuk tagihan ${invoice.invoice_number} berhasil dicatat`
            );
            onClose();
            onSuccess?.();
          },
          onError: (err: unknown) => {
            const apiMsg =
              err && typeof err === "object" && "response" in err
                ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
                : undefined;
            showErrorAlert("Gagal Catat Pembayaran", apiMsg || "Terjadi kesalahan saat mencatat pembayaran tunai.");
          },
        }
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0 border border-emerald-100 dark:border-emerald-900/50">
            <Banknote className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Catat Pembayaran Tunai (Cash)
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Penerimaan pembayaran langsung dari siswa di kantor administrasi bimbel
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="-mx-4 no-scrollbar max-h-[65vh] overflow-y-auto px-4 space-y-4">
        {/* 1. Ringkasan Tagihan Siswa Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                {invoice.invoice_number}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                <User className="h-3 w-3 text-slate-400" />
                {studentName}
              </span>
              {invoice.billing_period && (
                <>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Periode {invoice.billing_period}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {invoice.title}
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-0.5">
              Total Tagihan
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100">
              {formatRupiah(invoice.total_amount)}
            </span>
          </div>
        </div>

        {/* 2. Grid Rincian Input Pembayaran Tunai */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Kolom Kiri: Input Nominal & Opsi Cepat */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="paid_amount"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Nominal Diterima (Rp) <span className="text-rose-500">*</span>
              </Label>
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                Rp
              </span>
              <Input
              readOnly
                id="paid_amount"
                type="text"
                required
                value={paidAmountInput}
                onChange={(e) => setPaidAmountInput(formatRupiahInput(e.target.value))}
                placeholder="0"
                className="h-11 pl-10 text-base font-bold text-slate-900 dark:text-slate-100 rounded-xl"
              />
            </div>

            {/* Perubahan Status Tagihan Badge */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status Saat Ini:</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400 uppercase text-[11px]">
                  {invoice.status === "unpaid" ? "Belum Bayar" : invoice.status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                <span className="text-slate-400">Status Setelah Bayar:</span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 text-[11px]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Lunas (Paid)
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Catatan & Keterangan */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900 shadow-2xs space-y-3">
            <Label
              htmlFor="notes"
              className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Catatan Pembayaran
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Contoh: Diterima langsung oleh Kasir Admin..."
              className="text-xs rounded-xl"
            />

            <div className="flex items-start gap-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 p-2.5 border border-emerald-100 dark:border-emerald-900/40 text-[11px] text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Pembayaran tunai ini otomatis terverifikasi dan dicatat atas nama akun admin yang sedang login.
              </p>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter className="mt-2 flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={cashMutation.isPending}
          className="h-10 rounded-xl"
        >
          Batal
        </Button>
        <Button
          type="submit"
          disabled={cashMutation.isPending}
          className="h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-1.5 shadow-sm cursor-pointer"
        >
          {cashMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Banknote className="h-4 w-4" />
              <span>Konfirmasi Lunas</span>
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RecordCashModal({
  open,
  onOpenChange,
  invoice,
  onSuccess,
}: RecordCashModalProps) {
  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl md:max-w-3xl p-4 sm:p-6">
        <RecordCashForm
          key={invoice.id}
          invoice={invoice}
          onClose={() => onOpenChange(false)}
          onSuccess={onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}
