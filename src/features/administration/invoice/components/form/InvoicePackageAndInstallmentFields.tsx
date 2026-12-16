// Komponen pengaturan durasi paket tagihan (1, 3, 6, 12 bulan) dan batas maksimal cicilan pada form tagihan.
import { Input } from "@/components/ui/input";
import { InvoiceFormField } from "./InvoiceFormField";

interface InvoicePackageAndInstallmentFieldsProps {
  periodMonths: number;
  coverageRangeLabel: string | null;
  installmentCount: number | null;
  periodError?: string;
  installmentError?: string;
  onPeriodMonthsChange: (months: number) => void;
  onInstallmentChange: (count: number | null) => void;
}

export function InvoicePackageAndInstallmentFields({
  periodMonths,
  coverageRangeLabel,
  installmentCount,
  periodError,
  installmentError,
  onPeriodMonthsChange,
  onInstallmentChange,
}: InvoicePackageAndInstallmentFieldsProps) {
  return (
    <>
      <div className="md:col-span-2">
        <InvoiceFormField label="Durasi Paket Tagihan (Bulan)" error={periodError}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[1, 3, 6, 12].map((months) => (
              <button
                key={months}
                type="button"
                onClick={() => onPeriodMonthsChange(months)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  periodMonths === months
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                }`}
              >
                {months === 1 ? "1 Bulan (Reguler)" : `${months} Bulan`}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {coverageRangeLabel && periodMonths > 1 ? (
              <>
                Cakupan paket:{" "}
                <strong className="text-blue-600 dark:text-blue-400">{coverageRangeLabel}</strong>{" "}
                — jatuh tempo otomatis ke akhir masa paket dan siswa dilewati saat generate bulanan.
              </>
            ) : (
              "Siswa dengan paket lebih dari 1 bulan otomatis dilewati saat generate bulanan selama masa paket aktif."
            )}
          </p>
        </InvoiceFormField>
      </div>

      <div className="md:col-span-2">
        <InvoiceFormField label="Batas Maksimal Cicilan (Opsional)" error={installmentError}>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: null, label: "Bebas / Tidak Dibatasi" },
              { value: 2, label: "2x Cicilan" },
              { value: 3, label: "3x Cicilan" },
              { value: 6, label: "6x Cicilan" },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onInstallmentChange(opt.value)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  installmentCount === opt.value
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-[11px] text-slate-400">Custom:</span>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="cth: 4"
                value={installmentCount ?? ""}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "");
                  onInstallmentChange(
                    digits === "" ? null : Math.min(24, Math.max(1, Number(digits)))
                  );
                }}
                className="h-9 w-20 text-xs rounded-xl border-slate-200 dark:border-slate-800"
              />
              <span className="text-[11px] text-slate-400">kali</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Kosongkan jika bebas, atau tentukan maksimal berapa kali tagihan ini boleh dicicil (cicilan terakhir wajib melunasi sisa tagihan).
          </p>
        </InvoiceFormField>
      </div>
    </>
  );
}
