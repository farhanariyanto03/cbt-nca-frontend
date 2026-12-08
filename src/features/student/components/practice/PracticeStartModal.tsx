import { useState, useId, useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Layers,
  AlertTriangle,
  SlidersHorizontal,
  Lock,
  CheckCircle2,
  Star,
  Play,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  PRACTICE_DIFFICULTY_META,
  type PracticeDifficulty,
  type StudentPracticeQuestionBank,
} from "../../types/practice.types";

interface PracticeStartModalProps {
  isOpen: boolean;
  bank: StudentPracticeQuestionBank | null;
  initialDifficulty?: PracticeDifficulty;
  forceNew?: boolean;
  onClose: () => void;
  onStart: (params: {
    modul_id?: string;
    question_bank_id?: string;
    difficulty?: PracticeDifficulty;
    force_new?: boolean;
    limit?: number;
    random?: boolean;
  }) => Promise<void>;
  isLoading?: boolean;
}

type LimitPreset = "all" | 10 | 20 | 30 | 50 | "custom";

export function PracticeStartModal({
  isOpen,
  bank,
  initialDifficulty,
  forceNew = false,
  onClose,
  onStart,
  isLoading = false,
}: PracticeStartModalProps) {
  const customInputId = useId();
  const stages = bank?.stages ?? [];
  const passingScore = bank?.passing_score ?? 70;

  const [selectedDifficulty, setSelectedDifficulty] = useState<PracticeDifficulty>(
    initialDifficulty || bank?.recommended_difficulty || "easy"
  );
  // Default preset: "all"
  const [selectedPreset, setSelectedPreset] = useState<LimitPreset>("all");
  const [prevSyncKey, setPrevSyncKey] = useState<string>("");

  const syncKey = `${isOpen}:${bank?.id ?? ""}:${initialDifficulty ?? ""}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen && bank) {
      const target = initialDifficulty || bank.recommended_difficulty || "easy";
      const found = (bank.stages || []).find(
        (s) => s.difficulty === target && s.is_unlocked && s.total_questions > 0
      );
      if (found) {
        setSelectedDifficulty(found.difficulty);
      } else {
        const firstUnlocked = (bank.stages || []).find(
          (s) => s.is_unlocked && s.total_questions > 0
        );
        if (firstUnlocked) {
          setSelectedDifficulty(firstUnlocked.difficulty);
        }
      }
      setSelectedPreset("all");
    }
  }

  const activeStage = useMemo(
    () => stages.find((s) => s.difficulty === selectedDifficulty) || null,
    [stages, selectedDifficulty]
  );

  const isSelectedStageOngoing = Boolean(
    activeStage?.has_ongoing ||
      (bank?.has_ongoing && bank?.ongoing_difficulty === selectedDifficulty)
  );

  const totalQuestions = activeStage
    ? activeStage.total_questions
    : (bank?.total_questions ?? 0);
  const maxLimit = Math.min(totalQuestions, 100);

  const [customLimit, setCustomLimit] = useState<number>(() =>
    Math.min(10, Math.max(1, totalQuestions))
  );

  // Available preset choices based on totalQuestions
  const presets = useMemo(() => {
    const list: { key: LimitPreset; label: string; icon?: LucideIcon }[] = [
      { key: "all", label: `Semua (${totalQuestions})`, icon: Layers },
    ];

    if (totalQuestions >= 10) {
      list.push({ key: 10, label: "10 Soal" });
    }
    if (totalQuestions >= 20) {
      list.push({ key: 20, label: "20 Soal" });
    }
    if (totalQuestions >= 30) {
      list.push({ key: 30, label: "30 Soal" });
    }
    if (totalQuestions >= 50) {
      list.push({ key: 50, label: "50 Soal" });
    }

    list.push({ key: "custom", label: "Kustom", icon: SlidersHorizontal });
    return list;
  }, [totalQuestions]);

  // Compute effective limit to send
  const effectiveLimit =
    selectedPreset === "all"
      ? undefined
      : selectedPreset === "custom"
      ? Math.max(1, Math.min(Number(customLimit) || 1, maxLimit))
      : selectedPreset;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bank) return;

    if (isSelectedStageOngoing) {
      await onStart({
        modul_id: bank.modul_id || bank.id,
        difficulty: selectedDifficulty,
        force_new: false,
      });
      return;
    }

    await onStart({
      modul_id: bank.modul_id || bank.id,
      difficulty: selectedDifficulty,
      force_new: forceNew || Boolean(bank.has_ongoing && bank.ongoing_difficulty !== selectedDifficulty),
      limit: effectiveLimit,
      random: true,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-lg sm:max-w-xl p-6 rounded-3xl max-h-[90vh] overflow-y-auto"
        showCloseButton={true}
      >
        {/* Header */}
        <DialogHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Pilih Tahapan & Pengaturan Latihan
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Raih minimal skor {passingScore} untuk membuka tahapan kesulitan berikutnya
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Modul Context Box */}
        {bank && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-100/80 dark:bg-blue-900/40 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                <Layers className="h-3 w-3" />
                {bank.category_name || bank.program_name || "Mata Pelajaran"}
              </span>
              <span className="text-[11px] text-slate-400">•</span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Total {bank.total_questions} Soal
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
              {bank.name}
            </h4>
          </div>
        )}

        {/* Ongoing / Force New Banner */}
        {isSelectedStageOngoing ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-3 text-xs text-blue-700 dark:text-blue-300">
            <Play className="h-4 w-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold">Sesi Latihan Sedang Berjalan</p>
              <p className="mt-0.5 opacity-90 text-[11px]">
                Anda masih memiliki sesi latihan yang belum selesai pada tahapan ini. Klik tombol di bawah untuk melanjutkan pengerjaan.
              </p>
            </div>
          </div>
        ) : (forceNew || bank?.has_ongoing) ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Memulai Sesi Baru</p>
              <p className="mt-0.5 opacity-90 text-[11px]">
                Sesi latihan yang sedang berjalan pada modul ini akan diselesaikan otomatis saat Anda memulai tahapan baru.
              </p>
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Stage Selection */}
          {stages.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                1. Pilih Tahapan Kesulitan
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {stages.map((stage) => {
                  const meta = PRACTICE_DIFFICULTY_META[stage.difficulty];
                  const isEmpty = stage.total_questions === 0;
                  const isLocked = !stage.is_unlocked || isEmpty;
                  const isSelected = selectedDifficulty === stage.difficulty;
                  const isStageOngoing = Boolean(
                    stage.has_ongoing ||
                      (bank?.has_ongoing && bank?.ongoing_difficulty === stage.difficulty)
                  );

                  return (
                    <button
                      key={stage.difficulty}
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        setSelectedDifficulty(stage.difficulty);
                        setSelectedPreset("all");
                      }}
                      className={`flex flex-col gap-1.5 rounded-2xl border p-3 text-left transition-all ${
                        isEmpty
                          ? "border-slate-100 bg-slate-50/50 opacity-45 cursor-not-allowed dark:border-slate-800/50 dark:bg-slate-800/20"
                          : isLocked
                          ? "border-slate-200/80 bg-slate-50/80 opacity-70 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/40"
                          : isSelected
                          ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/50 cursor-pointer"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {meta.label}
                        </span>
                        {isEmpty ? (
                          <span className="text-[10px] font-semibold text-slate-400">
                            Kosong
                          </span>
                        ) : isLocked ? (
                          <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        ) : isStageOngoing ? (
                          <span className="rounded-md bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300 shrink-0">
                            Berjalan
                          </span>
                        ) : stage.is_passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : null}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{stage.total_questions} Soal tersedia</span>
                        {stage.best_score !== null ? (
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            Terbaik: {stage.best_score}
                            {stage.best_points !== null && stage.best_points !== undefined
                              ? ` • ${stage.best_points.toLocaleString("id-ID")} Poin`
                              : ""}
                          </span>
                        ) : isLocked && !isEmpty ? (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400">
                            Min. {passingScore}% tahap sebelumnya
                          </span>
                        ) : null}
                      </div>

                      {stage.difficulty !== "mixed" && !isEmpty && (
                        <div className="flex items-center gap-0.5 pt-0.5">
                          {[1, 2, 3].map((idx) => (
                            <Star
                              key={idx}
                              className={`h-3 w-3 ${
                                idx <= stage.stars
                                  ? "fill-amber-400 text-amber-500"
                                  : "text-slate-200 dark:text-slate-700"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question Limit Selection & Summary (hidden when resuming ongoing stage) */}
          {!isSelectedStageOngoing && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    2. Pilih Jumlah Soal (Limit)
                  </label>
                  <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                    {effectiveLimit ? `${effectiveLimit} Soal` : `Semua (${totalQuestions} Soal)`}
                  </span>
                </div>

                {/* Presets Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {presets.map((p) => {
                    const Icon = p.icon;
                    const isSelected = selectedPreset === p.key;

                    return (
                      <button
                        key={String(p.key)}
                        type="button"
                        onClick={() => setSelectedPreset(p.key)}
                        className={`flex items-center justify-center gap-2 rounded-xl border py-2 px-3 text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300 shadow-xs"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        {Icon && (
                          <Icon
                            className={`h-3.5 w-3.5 ${
                              isSelected
                                ? "text-blue-600 dark:text-blue-400"
                                : "text-slate-400"
                            }`}
                          />
                        )}
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Input Field if "custom" selected */}
                {selectedPreset === "custom" && (
                  <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900/50 dark:bg-blue-950/20 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor={customInputId}
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        Masukkan Jumlah Soal:
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id={customInputId}
                          type="number"
                          min={1}
                          max={maxLimit}
                          value={customLimit}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (isNaN(val)) {
                              setCustomLimit(1);
                            } else {
                              setCustomLimit(Math.max(1, Math.min(val, maxLimit)));
                            }
                          }}
                          className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-center text-xs font-bold text-slate-800 shadow-xs focus:border-blue-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          / {maxLimit} Butir
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Rentang 1 hingga {maxLimit} butir soal.
                    </p>
                  </div>
                )}
              </div>

              {/* Summary Callout */}
              <div className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/40 dark:text-slate-400 flex items-center justify-between">
                <span className="font-medium">Total Soal Dikerjakan:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {effectiveLimit ? `${effectiveLimit} Butir Soal` : `${totalQuestions} Butir (Semua)`}
                </span>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-98 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Menyiapkan...</span>
                </>
              ) : isSelectedStageOngoing ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Lanjutkan Mengerjakan</span>
                </>
              ) : (
                <span>Mulai Latihan Sekarang</span>
              )}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
