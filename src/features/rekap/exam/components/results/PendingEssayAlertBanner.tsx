import React from "react";
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PendingEssayAlertBannerProps {
  pendingCount: number;
}

export const PendingEssayAlertBanner: React.FC<PendingEssayAlertBannerProps> = ({
  pendingCount,
}) => {
  if (pendingCount <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4.5 rounded-2xl border border-amber-300 bg-linear-to-r from-amber-50 via-amber-50/70 to-orange-50/50 dark:border-amber-900/60 dark:from-amber-950/40 dark:via-amber-950/30 dark:to-orange-950/20 text-amber-950 dark:text-amber-100 shadow-sm">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300 shrink-0 mt-0.5 border border-amber-200 dark:border-amber-800">
          <AlertCircle className="h-5 w-5 animate-pulse" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-sm sm:text-base text-amber-950 dark:text-amber-100">
              Perhatian: Terdapat Jawaban Esai yang Belum Dinilai
            </h3>
            <Badge className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-2.5 py-0.5 whitespace-nowrap shadow-xs">
              {pendingCount} Esai Menunggu Penilaian
            </Badge>
          </div>
          <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed max-w-3xl">
            Ujian ini memiliki jawaban esai dari siswa yang memerlukan penilaian manual tentor. Silakan klik tombol{" "}
            <strong className="font-semibold text-amber-900 dark:text-amber-100">"Koreksi Esai"</strong> pada siswa di tabel di bawah untuk memberikan nilai dan memperbarui skor akhir.
          </p>
        </div>
      </div>
    </div>
  );
};
