import { Calendar, Repeat, CalendarRange } from "lucide-react";
import { FormField } from "./FormField";

export interface ScheduleModeSelectorProps {
  value: "single" | "recurring" | "batch";
  onChange: (mode: "single" | "recurring" | "batch") => void;
}

export function ScheduleModeSelector({
  value,
  onChange,
}: ScheduleModeSelectorProps) {
  return (
    <div className="md:col-span-2">
      <FormField label="Pilihan Metode Penjadwalan">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1">
          {/* Mode 1: Tunggal */}
          <button
            type="button"
            onClick={() => onChange("single")}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              value === "single"
                ? "border-2 border-blue-500 bg-blue-50/60 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                value === "single"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
              }`}
            >
              <Calendar className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[13px] font-bold">Jadwal Tunggal</div>
              <div className="text-[11px] text-slate-400 font-normal">
                Buat 1 sesi pada tanggal & jam tertentu
              </div>
            </div>
          </button>

          {/* Mode 2: Berulang (Pola Hari) */}
          <button
            type="button"
            onClick={() => onChange("recurring")}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              value === "recurring"
                ? "border-2 border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                value === "recurring"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
              }`}
            >
              <Repeat className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[13px] font-bold">Jadwal Berulang (Pola Hari)</div>
              <div className="text-[11px] text-slate-400 font-normal">
                Rutin mingguan (cth: tiap Senin & Rabu)
              </div>
            </div>
          </button>

          {/* Mode 3: Beberapa Tanggal */}
          <button
            type="button"
            onClick={() => onChange("batch")}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              value === "batch"
                ? "border-2 border-purple-500 bg-purple-50/60 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                value === "batch"
                  ? "bg-purple-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500"
              }`}
            >
              <CalendarRange className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[13px] font-bold">Beberapa Tanggal Sekaligus</div>
              <div className="text-[11px] text-slate-400 font-normal">
                Input daftar beberapa tanggal manual
              </div>
            </div>
          </button>
        </div>
      </FormField>
    </div>
  );
}

export default ScheduleModeSelector;

