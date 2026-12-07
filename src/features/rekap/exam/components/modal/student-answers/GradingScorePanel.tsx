import { Award, Save } from "lucide-react";
import type { StudentAnswerItem } from "../../../types/rekap-student-answer.types";
import { GRADING_PANEL_STYLES } from "./studentAnswersStyles";

interface GradingScorePanelProps {
  item: StudentAnswerItem;
  title: string;
  displayScore?: number;
  currentValue: string;
  step?: string;
  isSaving: boolean;
  onScoreChange: (value: string) => void;
  onSave: () => void;
}

export function GradingScorePanel({
  item,
  title,
  displayScore,
  currentValue,
  step = "0.5",
  isSaving,
  onScoreChange,
  onSave,
}: GradingScorePanelProps) {
  return (
    <div className={GRADING_PANEL_STYLES.container}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Award className={GRADING_PANEL_STYLES.icon} />
            <span className={GRADING_PANEL_STYLES.title}>{title}</span>
          </div>
          <p className={GRADING_PANEL_STYLES.description}>
            Bobot maksimal:{" "}
            <strong className={GRADING_PANEL_STYLES.highlightText}>
              {item.weight} Poin
            </strong>
            .
            {displayScore !== undefined &&
              item.score !== null &&
              item.score !== undefined && (
                <span className="ml-1 text-slate-600 dark:text-slate-300">
                  (Nilai saat ini: <strong>{displayScore}</strong> poin)
                </span>
              )}
            {" "}Masukkan nilai yang diperoleh siswa:
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className={GRADING_PANEL_STYLES.inputWrapper}>
            <input
              type="number"
              min="0"
              max={item.weight}
              step={step}
              value={currentValue}
              onChange={(e) => onScoreChange(e.target.value)}
              className={GRADING_PANEL_STYLES.input}
              placeholder="0"
            />
            <span className="text-xs font-medium text-slate-400">
              / {item.weight}
            </span>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onSave}
            className={GRADING_PANEL_STYLES.saveButton}
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? "Menyimpan..." : "Simpan Nilai"}
          </button>
        </div>
      </div>
    </div>
  );
}
