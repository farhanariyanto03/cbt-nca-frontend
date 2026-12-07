import { useState } from "react";
import { KeyRound, Copy, Check, ShieldAlert } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Exam } from "../../types/exam.type";
import { showSuccessToast } from "@/components/ui/sweet-alert";

interface ExamTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam?: Exam | null;
}

export function ExamTokenModal({ isOpen, onClose, exam }: ExamTokenModalProps) {
  const [copied, setCopied] = useState(false);

  if (!exam) return null;

  const tokenValue = exam.token_exam;
  const hasToken =
    tokenValue === true || (typeof tokenValue === "string" && tokenValue.trim().length > 0);

  const displayTokenString =
    typeof tokenValue === "string" && tokenValue.trim().length > 0
      ? tokenValue
      : hasToken
      ? "TOKEN AKTIF"
      : null;

  const handleCopyToken = async () => {
    if (!displayTokenString) return;
    try {
      await navigator.clipboard.writeText(displayTokenString);
      setCopied(true);
      showSuccessToast("Token berhasil disalin ke clipboard");
      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      // Fallback
    }
  };

  const handleClose = () => {
    setCopied(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md p-6 rounded-2xl sm:max-w-md border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <DialogHeader className="gap-1 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                Token Ujian
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400 line-clamp-1 max-w-[280px]">
                {exam.title}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-4">
          {hasToken && displayTokenString ? (
            <>
              {/* Token Display Box */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-5 text-center">
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400 mb-1">
                  KODE TOKEN MASUK
                </span>

                <div className="my-1.5 select-all font-mono text-2xl sm:text-3xl font-bold tracking-widest text-slate-900 dark:text-slate-100">
                  {displayTokenString}
                </div>

                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1">
                  Gunakan kode token ini untuk memulai sesi ujian
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={handleCopyToken}
                  className={`flex-1 h-10 gap-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    copied
                      ? "bg-emerald-600 hover:bg-emerald-600 text-white"
                      : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Salin Token</span>
                    </>
                  )}
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* No Token State */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-6 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-2">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Token Tidak Aktif
                </h4>
                <p className="mt-1 text-xs text-slate-400 max-w-[280px]">
                  Ujian ini tidak memerlukan token untuk dikerjakan oleh peserta.
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
