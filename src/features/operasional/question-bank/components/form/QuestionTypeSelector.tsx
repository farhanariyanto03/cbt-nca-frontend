import { CheckCircle2, ListChecks, Table2, FileText, Flame, Gauge } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { QuestionType, QuestionDifficulty } from "../../types/question.types";

export interface QuestionTypeSelectorProps {
  value: QuestionType;
  onChange: (type: QuestionType) => void;
  difficulty: QuestionDifficulty;
  onDifficultyChange: (difficulty: QuestionDifficulty) => void;
}

export function QuestionTypeSelector({
  value,
  onChange,
  difficulty,
  onDifficultyChange,
}: QuestionTypeSelectorProps) {
  return (
    <Card className="gap-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-0 shadow-xs ring-0">
      <CardContent className="p-6">
        <div className="flex flex-col gap-3">
          <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
            Tipe Pertanyaan <span className="text-red-400">*</span>
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Pilihan Ganda (Blue) */}
            <button
              type="button"
              onClick={() => onChange("multiple_choice")}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all text-left cursor-pointer ${
                value === "multiple_choice"
                  ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-blue-500/20 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors ${
                  value === "multiple_choice"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Pilihan Ganda
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Pilihan A-E dengan 1 kunci jawaban benar
                </span>
              </div>
            </button>

            {/* 2. PG Kompleks / Multiple Select (Violet / Purple) */}
            <button
              type="button"
              onClick={() => onChange("multiple_choice_complex")}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all text-left cursor-pointer ${
                value === "multiple_choice_complex"
                  ? "border-violet-500 bg-violet-50/50 dark:bg-violet-950/30 ring-2 ring-violet-500/20 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors ${
                  value === "multiple_choice_complex"
                    ? "bg-violet-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <ListChecks className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  PG Kompleks
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Memilih lebih dari 1 kunci jawaban benar (Multi-Select)
                </span>
              </div>
            </button>

            {/* 3. Benar - Salah (Teal) */}
            <button
              type="button"
              onClick={() => onChange("matrix")}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all text-left cursor-pointer ${
                value === "matrix"
                  ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 ring-2 ring-teal-500/20 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors ${
                  value === "matrix"
                    ? "bg-teal-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <Table2 className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Benar - Salah
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Pernyataan opsi Benar / Salah (Radio button pilih salah satu)
                </span>
              </div>
            </button>

            {/* 4. Essay / Uraian (Amber) */}
            <button
              type="button"
              onClick={() => onChange("essay")}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all text-left cursor-pointer ${
                value === "essay"
                  ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/20 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors ${
                  value === "essay"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                }`}
              >
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Essay / Uraian
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  Jawaban bebas teks uraian dengan rubrik penilaian
                </span>
              </div>
            </button>
          </div>

          {/* Tingkat Kesulitan Soal (Digunakan untuk Tahapan Practice & Label Bank Soal) */}
          <div className="pt-3 mt-1 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <Label className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">
                Tingkat Kesulitan Soal <span className="text-red-400">*</span>
              </Label>
              <span className="text-[11px] text-slate-400">
                Menentukan tahapan level pada ruang latihan (Practice)
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  key: "easy" as const,
                  label: "Mudah (Tahap 1)",
                  desc: "Konsep dasar & pemanasan",
                  icon: Flame,
                  activeClass:
                    "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 ring-2 ring-emerald-500/20",
                  iconClass: "bg-emerald-600 text-white",
                },
                {
                  key: "medium" as const,
                  label: "Sedang (Tahap 2)",
                  desc: "Aplikasi konsep menengah",
                  icon: Gauge,
                  activeClass:
                    "border-amber-500 bg-amber-50/60 dark:bg-amber-950/30 ring-2 ring-amber-500/20",
                  iconClass: "bg-amber-500 text-white",
                },
                {
                  key: "hard" as const,
                  label: "Sulit / HOTS (Tahap 3)",
                  desc: "Analisis tingkat lanjut",
                  icon: Flame,
                  activeClass:
                    "border-rose-500 bg-rose-50/60 dark:bg-rose-950/30 ring-2 ring-rose-500/20",
                  iconClass: "bg-rose-600 text-white",
                },
              ].map((item) => {
                const Icon = item.icon;
                const active = difficulty === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onDifficultyChange(item.key)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all text-left cursor-pointer ${
                      active
                        ? item.activeClass
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg shrink-0 transition-colors ${
                        active
                          ? item.iconClass
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.label}
                      </span>
                      <span className="hidden sm:block text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                        {item.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
