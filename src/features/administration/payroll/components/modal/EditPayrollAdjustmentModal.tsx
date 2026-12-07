import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Edit2, Loader2 } from "lucide-react";
import type { Payroll } from "../../types/payroll.types";
import { useUpdatePayroll } from "../../hooks/usePayrolls";
import { showSuccessToast, showErrorAlert } from "@/components/ui/sweet-alert";
import { formatRupiah, formatRupiahInput, parseRupiah } from "@/lib/format-price";

export interface EditPayrollAdjustmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payroll: Payroll | null;
  onSuccess?: () => void;
}

export function EditPayrollAdjustmentModal({
  open,
  onOpenChange,
  payroll,
  onSuccess,
}: EditPayrollAdjustmentModalProps) {
  const [bonusAmount, setBonusAmount] = useState<number>(0);
  const [displayBonusAmount, setDisplayBonusAmount] = useState<string>("");
  const [bonusNotes, setBonusNotes] = useState<string>("");

  const [deductionAmount, setDeductionAmount] = useState<number>(0);
  const [displayDeductionAmount, setDisplayDeductionAmount] = useState<string>("");
  const [deductionNotes, setDeductionNotes] = useState<string>("");

  const [notes, setNotes] = useState<string>("");

  const updateMutation = useUpdatePayroll();

  useEffect(() => {
    if (open && payroll) {
      const bonus = payroll.bonus_amount || 0;
      setBonusAmount(bonus);
      setDisplayBonusAmount(bonus > 0 ? formatRupiahInput(bonus) : "");
      setBonusNotes(payroll.bonus_notes || "");

      const deduction = payroll.deduction_amount || 0;
      setDeductionAmount(deduction);
      setDisplayDeductionAmount(deduction > 0 ? formatRupiahInput(deduction) : "");
      setDeductionNotes(payroll.deduction_notes || "");

      setNotes(payroll.notes || "");
    }
  }, [open, payroll]);

  if (!payroll) return null;

  const calculatedNet = Math.max(
    0,
    payroll.teaching_honor + Number(bonusAmount || 0) - Number(deductionAmount || 0)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateMutation.mutate(
      {
        id: payroll.id,
        payload: {
          bonus_amount: Number(bonusAmount || 0),
          bonus_notes: bonusNotes.trim() || null,
          deduction_amount: Number(deductionAmount || 0),
          deduction_notes: deductionNotes.trim() || null,
          notes: notes.trim() || null,
        },
      },
      {
        onSuccess: () => {
          showSuccessToast("Penyesuaian slip gaji berhasil disimpan.");
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (err: unknown) => {
          const apiMessage =
            err && typeof err === "object" && "response" in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data
                  ?.message
              : "Terjadi kesalahan.";
          showErrorAlert("Gagal", apiMessage || "Gagal memperbarui slip gaji.");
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0 border border-blue-100 dark:border-blue-900/50">
                <Edit2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Penyesuaian Bonus & Potongan
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                  {payroll.payroll_number} • {payroll.tentor?.name}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="-mx-4 no-scrollbar max-h-[60vh] overflow-y-auto px-4 space-y-4">
            {/* Honor Dasar */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3.5 flex justify-between items-center text-xs">
              <span className="text-slate-500 dark:text-slate-400">Honor Sesi Mengajar:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {formatRupiah(payroll.teaching_honor)}
              </span>
            </div>

            {/* Bonus */}
            <div className="space-y-2">
              <Label className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                + Tambahan Bonus (Rp)
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                  Rp
                </span>
                <Input
                  type="text"
                  placeholder="0"
                  value={displayBonusAmount}
                  onChange={(e) => {
                    const formatted = formatRupiahInput(e.target.value);
                    setDisplayBonusAmount(formatted);
                    setBonusAmount(parseRupiah(formatted));
                  }}
                  className="h-10 pl-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <Input
                type="text"
                value={bonusNotes}
                onChange={(e) => setBonusNotes(e.target.value)}
                placeholder="Contoh: Bonus kelas malam (opsional)"
                className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              />
            </div>

            {/* Potongan */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Label className="text-[12px] font-semibold text-rose-600 dark:text-rose-400">
                - Potongan Kasbon/Denda (Rp)
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-400">
                  Rp
                </span>
                <Input
                  type="text"
                  placeholder="0"
                  value={displayDeductionAmount}
                  onChange={(e) => {
                    const formatted = formatRupiahInput(e.target.value);
                    setDisplayDeductionAmount(formatted);
                    setDeductionAmount(parseRupiah(formatted));
                  }}
                  className="h-10 pl-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <Input
                type="text"
                value={deductionNotes}
                onChange={(e) => setDeductionNotes(e.target.value)}
                placeholder="Contoh: Kasbon / Terlambat (opsional)"
                className="h-10 text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              />
            </div>

            {/* Catatan Umum */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                Catatan Tambahan
              </Label>
              <Textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan untuk tentor..."
                className="w-full text-[13px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              />
            </div>

            {/* Total Net Preview */}
            <div className="rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 flex justify-between items-center text-xs">
              <span className="font-bold text-blue-900 dark:text-blue-300">
                Total Akhir (Take Home Pay):
              </span>
              <span className="text-base font-black text-blue-900 dark:text-blue-200">
                {formatRupiah(calculatedNet)}
              </span>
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
              disabled={updateMutation.isPending}
              className="h-10 gap-2 text-[13px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition active:scale-[0.98] cursor-pointer"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Perubahan</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
