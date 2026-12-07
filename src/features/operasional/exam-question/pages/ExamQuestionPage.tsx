import { useState, useMemo } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import Swal from "sweetalert2";
import {
  useAvailableQuestionBanks,
  useSyncExamQuestionBanks,
} from "../hooks/useExamQuestions";
import { useExam } from "@/features/operasional/exam/hooks/useExams";
import { useModul } from "@/features/master-data/modul/hooks/useModuls";
import { useProgram } from "@/features/master-data/programs/hooks/usePrograms";
import { ExamDetailBanner } from "../components/ExamDetailBanner";
import { ExamQuestionStats } from "../components/ExamQuestionStats";
import { ExamQuestionToolbar } from "../components/ExamQuestionToolbar";
import { AvailableQuestionBankCard } from "../components/AvailableQuestionBankCard";
import { ExamQuestionBottomBar } from "../components/ExamQuestionBottomBar";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import {
  showErrorAlert,
  showConfirmation,
  showSuccessToast,
  showErrorToast,
} from "@/components/ui/sweet-alert";
import { useDebounce } from "@/hooks/useDebounce";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useHasPermission } from "@/hooks/useHasPermission";
import { NoPermission } from "@/components/ui/no-permission";
import {
  distributeWeightsToTotal100,
  calculateTotalWeight,
} from "../utils/weight.utils";
import { matchesQuestionSearch } from "../utils/search.utils";
import type { AvailableQuestionBank } from "../types/exam-question.types";
import type { Question } from "@/features/operasional/question-bank/types/question.types";

export default function ExamQuestionPage() {
  const navigate = useNavigate();
  const { hasPermission } = useHasPermission();
  const canManageQuestions = hasPermission("exam-questions.create");

  const params = useParams<{
    programId?: string;
    modulId?: string;
    examId?: string;
  }>();
  const [searchParams] = useSearchParams();

  const programId = params.programId || searchParams.get("program_id") || "";
  const modulId = params.modulId || searchParams.get("modul_id") || "";
  const examId = params.examId || searchParams.get("exam_id") || "";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [expandAllKey, setExpandAllKey] = useState<number>(0);
  const [expandAllState, setExpandAllState] = useState<boolean>(false);

  // Live Selection & Weight State
  const [customSelectedIds, setCustomSelectedIds] = useState<Set<string> | null>(null);
  const [customWeights, setCustomWeights] = useState<Record<string, number> | null>(null);
  const [isAuto100, setIsAuto100] = useState<boolean>(true);

  // Queries
  const { data: examResponse } = useExam(examId || undefined);
  const exam = examResponse?.data;
  usePageTitle(exam ? `Pengaturan Soal - ${exam.title}` : "Pengaturan Soal Ujian");

  const actualModulId = modulId || exam?.modul_id || "";
  const { data: modulResponse } = useModul(actualModulId || undefined);
  const modul = modulResponse?.data || exam?.modul;

  const actualProgramId = programId || exam?.program_id || modul?.program_id || "";
  const { data: programResponse } = useProgram(actualProgramId || undefined);
  const program = programResponse?.data || exam?.program;

  const {
    data: banksResponse,
    isLoading: isBanksLoading,
    isError,
    refetch,
  } = useAvailableQuestionBanks(examId || undefined);

  const syncMutation = useSyncExamQuestionBanks();

  const questionBanks: AvailableQuestionBank[] = useMemo(() => {
    return banksResponse?.data || [];
  }, [banksResponse]);

  // Compute default selected questions and weights derived from server data
  const defaultState = useMemo(() => {
    const initialSelected = new Set<string>();
    const initialWeights: Record<string, number> = {};

    questionBanks.forEach((bank: AvailableQuestionBank) => {
      bank.questions?.forEach((q: Question) => {
        const isSelected =
          q.is_selected_in_exam === true ||
          q.is_selected === true ||
          Boolean(q.exam_question_id) ||
          (Boolean(bank.is_selected) && q.is_selected !== false && q.is_selected_in_exam !== false);

        const weightVal = q.weight ?? q.pivot?.weight;

        if (isSelected) {
          initialSelected.add(q.id);
          if (weightVal !== undefined && weightVal !== null && !isNaN(Number(weightVal))) {
            initialWeights[q.id] = Number(weightVal);
          } else {
            initialWeights[q.id] = 1;
          }
        }
      });
    });

    const currentSum = calculateTotalWeight(initialSelected, initialWeights);
    let finalWeights = initialWeights;
    if (initialSelected.size > 0) {
      if (Math.abs(currentSum - 100) < 0.01 || currentSum > 0) {
        finalWeights = initialWeights;
      } else {
        finalWeights = distributeWeightsToTotal100(initialSelected);
      }
    }

    return {
      selectedIds: initialSelected,
      weights: finalWeights,
    };
  }, [questionBanks]);

  // Active state (uses custom user overrides if edited, otherwise uses derived default)
  const selectedQuestionIds = customSelectedIds ?? defaultState.selectedIds;
  const weights = customWeights ?? defaultState.weights;

  // Handlers for Question Selection
  const handleToggleQuestionSelect = (questionId: string, selected: boolean) => {
    const next = new Set(selectedQuestionIds);
    if (selected) {
      next.add(questionId);
    } else {
      next.delete(questionId);
    }

    setCustomSelectedIds(next);

    // If Auto100 mode is enabled, recalculate all weights to exact 100
    if (isAuto100) {
      const balanced = distributeWeightsToTotal100(next);
      setCustomWeights(balanced);
    } else {
      if (selected && weights[questionId] === undefined) {
        setCustomWeights({
          ...weights,
          [questionId]: 1,
        });
      }
    }
  };

  const handleQuestionWeightChange = (questionId: string, weight: number) => {
    setIsAuto100(false);
    setCustomWeights({
      ...weights,
      [questionId]: weight,
    });
  };

  // Handlers for Bank-level actions
  const handleSelectAllInBank = (bankId: string) => {
    const targetBank = questionBanks.find((b: AvailableQuestionBank) => b.id === bankId);
    if (!targetBank || !targetBank.questions) return;

    const next = new Set(selectedQuestionIds);
    targetBank.questions.forEach((q: Question) => next.add(q.id));
    setCustomSelectedIds(next);

    if (isAuto100) {
      const balanced = distributeWeightsToTotal100(next);
      setCustomWeights(balanced);
    } else {
      const nextW = { ...weights };
      targetBank.questions.forEach((q: Question) => {
        if (nextW[q.id] === undefined) {
          nextW[q.id] = 1;
        }
      });
      setCustomWeights(nextW);
    }
  };

  const handleDeselectAllInBank = (bankId: string) => {
    const targetBank = questionBanks.find((b: AvailableQuestionBank) => b.id === bankId);
    if (!targetBank || !targetBank.questions) return;

    const next = new Set(selectedQuestionIds);
    targetBank.questions.forEach((q: Question) => next.delete(q.id));
    setCustomSelectedIds(next);

    if (isAuto100) {
      const balanced = distributeWeightsToTotal100(next);
      setCustomWeights(balanced);
    }
  };

  // Bulk Actions
  const handleDistributeWeightsEvenly = () => {
    if (selectedQuestionIds.size === 0) return;
    const balanced = distributeWeightsToTotal100(selectedQuestionIds);
    setCustomWeights(balanced);
    setIsAuto100(true);
  };

  const handleSetAllSelectedWeights = (weight: number) => {
    setIsAuto100(false);
    const next = { ...weights };
    selectedQuestionIds.forEach((qId: string) => {
      next[qId] = weight;
    });
    setCustomWeights(next);
  };

  const handleSelectAllBanks = () => {
    const next = new Set<string>();
    questionBanks.forEach((b: AvailableQuestionBank) => {
      b.questions?.forEach((q: Question) => {
        next.add(q.id);
      });
    });

    setCustomSelectedIds(next);
    if (isAuto100) {
      setCustomWeights(distributeWeightsToTotal100(next));
    } else {
      const nextWeights = { ...weights };
      next.forEach((id: string) => {
        if (nextWeights[id] === undefined) nextWeights[id] = 1;
      });
      setCustomWeights(nextWeights);
    }
  };

  const handleDeselectAll = () => {
    setCustomSelectedIds(new Set());
    setCustomWeights({});
  };

  // Total calculated weight
  const totalCalculatedWeight = useMemo(() => {
    return calculateTotalWeight(selectedQuestionIds, weights);
  }, [selectedQuestionIds, weights]);

  // Execute Actual Sync to Backend
  const executeSave = (customWeightsMap?: Record<string, number>) => {
    if (!examId) return;

    const weightsToSend = customWeightsMap || weights;

    const activeBankIds = questionBanks
      .filter((bank: AvailableQuestionBank) =>
        bank.questions?.some((q: Question) => selectedQuestionIds.has(q.id))
      )
      .map((bank: AvailableQuestionBank) => bank.id);

    const weightPayload: Record<string, number> = {};
    selectedQuestionIds.forEach((qId: string) => {
      weightPayload[qId] = Number(weightsToSend[qId] ?? 1);
    });

    const payload = {
      question_bank_ids: activeBankIds,
      weight: weightPayload,
    };

    syncMutation.mutate(
      { examId, payload },
      {
        onSuccess: () => {
          showSuccessToast("Soal ujian berhasil disimpan");
          navigate(backUrl);
        },
        onError: (err: unknown) => {
          const errorObj = err as {
            response?: { data?: { message?: string } };
            message?: string;
          };
          const message =
            errorObj?.response?.data?.message ||
            errorObj?.message ||
            "Terjadi kesalahan saat menyimpan soal ujian.";
          showErrorAlert("Gagal Menyimpan", message);
          showErrorToast(message);
        },
      }
    );
  };

  // Submit Handler with Validation
  const handleSave = async () => {
    if (!examId) return;

    if (selectedQuestionIds.size === 0) {
      showErrorAlert(
        "Pilih Soal",
        "Silakan pilih setidaknya 1 butir soal sebelum menyimpan."
      );
      return;
    }

    const currentTotal = totalCalculatedWeight;
    const isDark = document.documentElement.classList.contains("dark");

    // If total weight is not practical 100, prompt confirmation to auto-balance or save as is
    if (Math.abs(currentTotal - 100) >= 0.01) {
      const result = await Swal.fire({
        title: "Total Bobot Belum Pas 100 Poin",
        text: `Total bobot soal saat ini adalah ${currentTotal} poin (bukan 100). Apakah Anda ingin otomatis menyesuaikan bobot agar pas 100.00 poin?`,
        icon: "warning",
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Ya, Sesuaikan ke 100 & Simpan",
        denyButtonText: "Tetap Simpan Apa Adanya",
        cancelButtonText: "Batal / Periksa Lagi",
        confirmButtonColor: "#2563eb",
        denyButtonColor: "#64748b",
        cancelButtonColor: "#94a3b8",
        background: isDark ? "#0f172a" : "#ffffff",
        color: isDark ? "#f8fafc" : "#0f172a",
      });

      if (result.isConfirmed) {
        const fixedWeights = distributeWeightsToTotal100(selectedQuestionIds);
        setCustomWeights(fixedWeights);
        setIsAuto100(true);
        executeSave(fixedWeights);
      } else if (result.isDenied) {
        executeSave();
      }
      return;
    }

    // If already exactly 100, show confirmation alert before saving
    const result = await showConfirmation(
      "Konfirmasi Simpan Soal",
      `Apakah Anda yakin ingin menyimpan ${selectedQuestionIds.size} butir soal pilihan untuk ujian ini?`,
      "Ya, Simpan",
      "Batal",
      "question"
    );

    if (result.isConfirmed) {
      executeSave();
    }
  };

  // Filtered Question Banks
  const filteredBanks = useMemo<AvailableQuestionBank[]>(() => {
    return questionBanks.filter((bank: AvailableQuestionBank) => {
      // Search
      if (debouncedSearch) {
        const query = debouncedSearch.toLowerCase().trim();
        const matchesName = bank.name.toLowerCase().includes(query);
        const matchesModul = bank.modul?.name?.toLowerCase().includes(query);
        const matchesQuestion = bank.questions?.some((q: Question) =>
          matchesQuestionSearch(q, query)
        );
        if (!matchesName && !matchesModul && !matchesQuestion) return false;
      }

      // Selected
      const hasSelectedInBank = bank.questions?.some((q: Question) =>
        selectedQuestionIds.has(q.id)
      );
      if (selectedFilter === "selected" && !hasSelectedInBank) return false;
      if (selectedFilter === "unselected" && hasSelectedInBank) return false;

      return true;
    });
  }, [questionBanks, debouncedSearch, selectedFilter, selectedQuestionIds]);

  const handleToggleExpandAll = () => {
    setExpandAllState(!expandAllState);
    setExpandAllKey((prev) => prev + 1);
  };

  const backUrl = `/operasional/exam/program/${actualProgramId}/modul/${actualModulId}`;

  if (!canManageQuestions) {
    return <NoPermission description="Anda tidak memiliki izin untuk mengelola butir soal ujian." />;
  }

  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          to={backUrl}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Pengaturan Soal Ujian
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pilih butir soal dari bank soal. Total bobot otomatis dihitung agar pas 100 poin
          </p>
        </div>
      </div>

      {/* Exam Details Context Banner */}
      <ExamDetailBanner exam={exam} modul={modul} program={program} />

      {/* Real-time Stats Summary */}
      {!isBanksLoading && questionBanks.length > 0 && (
        <ExamQuestionStats
          banks={questionBanks}
          selectedQuestionIds={selectedQuestionIds}
          weights={weights}
        />
      )}

      {/* Toolbar & Filter */}
      <ExamQuestionToolbar
        search={search}
        onSearchChange={setSearch}
        selectedFilter={selectedFilter}
        onFilterChange={setSelectedFilter}
        isAuto100={isAuto100}
        onToggleAuto100={() => {
          const nextAuto = !isAuto100;
          setIsAuto100(nextAuto);
          if (nextAuto && selectedQuestionIds.size > 0) {
            setCustomWeights(distributeWeightsToTotal100(selectedQuestionIds));
          }
        }}
        hasSelectedQuestions={selectedQuestionIds.size > 0}
        onResetSelection={handleDeselectAll}
        onSelectAllQuestions={handleSelectAllBanks}
        expandAllState={expandAllState}
        onToggleExpandAll={handleToggleExpandAll}
      />

      {/* Main Content Area */}
      {isBanksLoading ? (
        <TableSkeleton rowCount={4} />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-3">
            Gagal memuat daftar bank soal untuk ujian ini.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 text-white hover:bg-red-500 transition cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      ) : filteredBanks.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1">
            Tidak ada bank soal yang cocok
          </h3>
          <p className="text-xs text-slate-400 max-w-sm">
            {search || selectedFilter !== "all"
              ? "Coba ubah kata kunci pencarian atau sesuaikan filter Anda."
              : "Belum ada bank soal yang tersedia untuk modul ini."}
          </p>
        </div>
      ) : (
        <div
          key={expandAllKey}
          className={`space-y-4 ${
            filteredBanks.length > 3
              ? "max-h-[600px] sm:max-h-[640px] overflow-y-auto pr-1.5 p-0.5"
              : ""
          }`}
        >
          {filteredBanks.map((bank: AvailableQuestionBank, index: number) => (
            <AvailableQuestionBankCard
              key={bank.id}
              bank={bank}
              index={index}
              searchQuery={debouncedSearch}
              isExpandedDefault={expandAllState}
              selectedQuestionIds={selectedQuestionIds}
              weights={weights}
              onToggleQuestionSelect={handleToggleQuestionSelect}
              onQuestionWeightChange={handleQuestionWeightChange}
              onSelectAllInBank={handleSelectAllInBank}
              onDeselectAllInBank={handleDeselectAllInBank}
            />
          ))}
        </div>
      )}

      {/* Floating Sticky Save & Action Bar */}
      <ExamQuestionBottomBar
        selectedCount={selectedQuestionIds.size}
        totalWeight={totalCalculatedWeight}
        isSaving={syncMutation.isPending}
        onDistributeEvenly={handleDistributeWeightsEvenly}
        onSetAllWeights={handleSetAllSelectedWeights}
        onSave={handleSave}
      />
    </div>
  );
}
