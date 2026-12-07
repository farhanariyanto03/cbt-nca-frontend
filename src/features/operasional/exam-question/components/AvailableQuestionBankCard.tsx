import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Layers,
  HelpCircle,
  Clock,
  CheckSquare,
  Square,
  Scale,
} from "lucide-react";
import { QuestionItemPreview } from "./QuestionItemPreview";
import { matchesQuestionSearch } from "../utils/search.utils";
import type { AvailableQuestionBank } from "../types/exam-question.types";
import type { Question } from "@/features/operasional/question-bank/types/question.types";

type AvailableQuestionBankCardProps = {
  bank: AvailableQuestionBank;
  index?: number;
  searchQuery?: string;
  isExpandedDefault?: boolean;
  selectedQuestionIds: Set<string>;
  weights: Record<string, number>;
  onToggleQuestionSelect: (questionId: string, selected: boolean) => void;
  onQuestionWeightChange: (questionId: string, weight: number) => void;
  onSelectAllInBank: (bankId: string) => void;
  onDeselectAllInBank: (bankId: string) => void;
};

export function AvailableQuestionBankCard({
  bank,
  index = 0,
  searchQuery = "",
  isExpandedDefault = false,
  selectedQuestionIds,
  weights,
  onToggleQuestionSelect,
  onQuestionWeightChange,
  onSelectAllInBank,
  onDeselectAllInBank,
}: AvailableQuestionBankCardProps) {
  const [isExpanded, setIsExpanded] = useState(isExpandedDefault);
  const status = (bank.status || "draft").toLowerCase();
  const isPublic = status === "public";

  const bankQuestions = bank.questions || [];
  const totalQuestions = bankQuestions.length;

  const trimmedQuery = searchQuery.toLowerCase().trim();
  const matchesBankMeta =
    trimmedQuery !== "" &&
    (bank.name.toLowerCase().includes(trimmedQuery) ||
      (bank.modul?.name?.toLowerCase().includes(trimmedQuery) ?? false));

  const displayedQuestions =
    trimmedQuery && !matchesBankMeta
      ? bankQuestions.filter((q: Question) => matchesQuestionSearch(q, trimmedQuery))
      : bankQuestions;

  const selectedCount = bankQuestions.filter((q: Question) =>
    selectedQuestionIds.has(q.id)
  ).length;

  const isAllSelected = totalQuestions > 0 && selectedCount === totalQuestions;
  const isPartiallySelected = selectedCount > 0 && selectedCount < totalQuestions;
  const isAnySelected = selectedCount > 0;

  const totalBankWeight = bankQuestions.reduce((sum: number, q: Question) => {
    if (selectedQuestionIds.has(q.id)) {
      return sum + (weights[q.id] ?? 1);
    }
    return sum;
  }, 0);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    try {
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isAnySelected
          ? "border-blue-300 dark:border-blue-800/60 bg-white dark:bg-slate-900 shadow-sm ring-1 ring-blue-500/10"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs"
      }`}
    >
      {/* Top Header Card */}
      <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Section: Info & Metadata */}
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-start gap-3.5 flex-1 min-w-0 cursor-pointer select-none"
        >
          {/* Index Icon */}
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl font-bold text-sm shrink-0 border mt-0.5 transition ${
              isAnySelected
                ? "bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/80 shadow-xs"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
            }`}
          >
            <BookOpen className="h-5 w-5" />
          </div>

          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Selection Status Badge */}
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                  isAllSelected
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800"
                    : isPartiallySelected
                    ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800"
                    : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                }`}
              >
                {isAllSelected ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    Semua Soal Terpilih ({selectedCount} Soal)
                  </>
                ) : isPartiallySelected ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-blue-500" />
                    {selectedCount} dari {totalQuestions} Soal Terpilih
                  </>
                ) : (
                  "Belum Digunakan"
                )}
              </span>

              {/* Total Bank Weight Badge when selected */}
              {isAnySelected && (
                <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                  <Scale className="h-3 w-3 text-blue-500" />
                  Bobot Bank: {Number(totalBankWeight.toFixed(2))} Poin
                </span>
              )}

              {/* Public/Draft Status Badge */}
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize border ${
                  isPublic
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800"
                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPublic ? "bg-indigo-500" : "bg-amber-500"
                  }`}
                />
                {status}
              </span>

              {/* Modul Tag */}
              {bank.modul?.name && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <Layers className="h-3 w-3 text-slate-400" />
                  <span className="truncate max-w-[200px]">{bank.modul.name}</span>
                </span>
              )}
            </div>

            {/* Bank Soal Name */}
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base leading-snug">
              <span className="text-slate-400 dark:text-slate-500 font-medium mr-1.5">
                #{index + 1}
              </span>
              {bank.name}
            </h3>

            {/* Metadata info */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                <strong className="font-semibold text-slate-700 dark:text-slate-300">
                  {totalQuestions}
                </strong>{" "}
                butir soal
              </span>
              {bank.created_at && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Dibuat {formatDate(bank.created_at)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Actions & Expand Button */}
        <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800 shrink-0">
          {/* Quick Bank Selection Toggle */}
          {totalQuestions > 0 && (
            <div className="flex items-center gap-1.5">
              {isAllSelected ? (
                <button
                  type="button"
                  onClick={() => onDeselectAllInBank(bank.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition cursor-pointer shadow-2xs"
                >
                  <Square className="h-3.5 w-3.5" />
                  Batal Pilih Bank
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectAllInBank(bank.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition cursor-pointer shadow-2xs"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  Pilih Semua Soal
                </button>
              )}
            </div>
          )}

          {/* Toggle Expand Action */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <span>{isExpanded ? "Tutup Soal" : `Buka (${totalQuestions})`}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                isExpanded ? "rotate-180 text-blue-500" : "text-slate-400"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expanded Questions Content */}
      {isExpanded && (
        <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daftar Butir Soal ({selectedCount} dari {totalQuestions} Terpilih
              {trimmedQuery && !matchesBankMeta
                ? ` • ${displayedQuestions.length} Cocok`
                : ""}
              )
            </h4>

            {isAnySelected && (
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Bobot Terkumpul Bank Ini: {Number(totalBankWeight.toFixed(2))} Poin
              </span>
            )}
          </div>

          {displayedQuestions.length > 0 ? (
            <div className="space-y-3">
              {displayedQuestions.map((question: Question, qIdx: number) => (
                <QuestionItemPreview
                  key={question.id || qIdx}
                  question={question}
                  index={qIdx}
                  isSelected={selectedQuestionIds.has(question.id)}
                  weight={weights[question.id] ?? 1}
                  onToggleSelect={onToggleQuestionSelect}
                  onWeightChange={onQuestionWeightChange}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-sm">
              Tidak ada butir soal dalam bank soal ini.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
