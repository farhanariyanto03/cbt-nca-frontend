import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  History,
  BookOpen,
  Trophy,
} from "lucide-react";
import { SearchInput } from "@/components/ui/search-input";
import { useAuthStore } from "@/store/auth.store";
import { showErrorAlert } from "@/components/ui/sweet-alert";
import { usePracticeQuestionBanks, useStartPractice } from "../hooks/usePractice";
import { PracticeQuestionBankCard } from "../components/practice/PracticeQuestionBankCard";
import { PracticeHistoryModal } from "../components/practice/PracticeHistoryModal";
import { PracticeStartModal } from "../components/practice/PracticeStartModal";
import { PracticeLeaderboardView } from "../components/practice/PracticeLeaderboardView";
import type {
  PracticeDifficulty,
  StudentPracticeQuestionBank,
} from "../types/practice.types";

type PracticeFilterStatus = "all" | "available" | "ongoing" | "completed" | "leaderboard";

export function StudentPracticeListPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PracticeFilterStatus>("all");
  const [leaderboardProgramId, setLeaderboardProgramId] = useState<string>("");
  const [leaderboardModulId, setLeaderboardModulId] = useState<string>("all");
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedBankForModal, setSelectedBankForModal] = useState<{
    bank: StudentPracticeQuestionBank;
    forceNew: boolean;
    difficulty?: PracticeDifficulty;
  } | null>(null);

  const { data: rawQuestionBanks, isLoading } = usePracticeQuestionBanks();
  const questionBanks: StudentPracticeQuestionBank[] = rawQuestionBanks ?? [];
  const startPracticeMutation = useStartPractice();

  const programOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of user?.profile?.programs ?? []) {
      if (p.id && p.name) map.set(p.id, p.name);
    }
    for (const b of questionBanks) {
      if (b.program_id && b.program_name) map.set(b.program_id, b.program_name);
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [user?.profile?.programs, questionBanks]);

  const activeProgramId = useMemo(() => {
    if (leaderboardProgramId && programOptions.some((p) => p.id === leaderboardProgramId)) {
      return leaderboardProgramId;
    }
    const practicedProgramId = questionBanks.find((b) => (b.completed_attempts || 0) > 0)?.program_id;
    return practicedProgramId || programOptions[0]?.id || "";
  }, [leaderboardProgramId, programOptions, questionBanks]);

  const modulOptions = useMemo(() => {
    return questionBanks
      .filter((b) => !activeProgramId || b.program_id === activeProgramId)
      .map((b) => ({ id: b.modul_id || b.id, name: b.name }));
  }, [questionBanks, activeProgramId]);

  const programName =
    programOptions.map((p) => p.name).join(" • ") || "Latihan Mandiri CBT";

  const activeLeaderboardLabel = useMemo(() => {
    if (leaderboardModulId !== "all") {
      return modulOptions.find((m) => m.id === leaderboardModulId)?.name ?? "Modul";
    }
    return programOptions.find((p) => p.id === activeProgramId)?.name ?? "Program";
  }, [activeProgramId, leaderboardModulId, programOptions, modulOptions]);

  // Overall Statistics
  const stats = useMemo(() => {
    const totalBanks = questionBanks.length;
    const ongoingBanks = questionBanks.filter((b: StudentPracticeQuestionBank) => b.has_ongoing).length;
    const completedAttempts = questionBanks.reduce(
      (acc: number, b: StudentPracticeQuestionBank) => acc + (b.completed_attempts || 0),
      0
    );
    const validScores = questionBanks
      .map((b: StudentPracticeQuestionBank) => b.best_score)
      .filter((s: number | null): s is number => s !== null);
    const topScore = validScores.length > 0 ? Math.max(...validScores) : null;

    return { totalBanks, ongoingBanks, completedAttempts, topScore };
  }, [questionBanks]);

  // Status Filter Tabs
  const statusFilters = useMemo(
    () => [
      { key: "all" as const, label: "Semua Latihan", count: questionBanks.length },
      {
        key: "available" as const,
        label: "Tersedia",
        count: questionBanks.filter(
          (b: StudentPracticeQuestionBank) => !b.has_ongoing && (b.completed_attempts || 0) === 0
        ).length,
      },
      {
        key: "ongoing" as const,
        label: "Sedang Berlangsung",
        count: questionBanks.filter((b: StudentPracticeQuestionBank) => b.has_ongoing).length,
      },
      {
        key: "completed" as const,
        label: "Selesai",
        count: questionBanks.filter((b: StudentPracticeQuestionBank) => (b.completed_attempts || 0) > 0).length,
      },
      {
        key: "leaderboard" as const,
        label: "Leaderboard",
        isLeaderboard: true,
      },
    ],
    [questionBanks]
  );

  // Filtered banks
  const filteredBanks = useMemo(() => {
    return questionBanks.filter((b: StudentPracticeQuestionBank) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        b.name.toLowerCase().includes(q) ||
        (b.modul_name?.toLowerCase().includes(q) ?? false) ||
        (b.program_name?.toLowerCase().includes(q) ?? false);

      const matchStatus = (() => {
        if (statusFilter === "all") return true;
        if (statusFilter === "available")
          return !b.has_ongoing && (b.completed_attempts || 0) === 0;
        if (statusFilter === "ongoing") return b.has_ongoing;
        if (statusFilter === "completed")
          return (b.completed_attempts || 0) > 0;
        return true;
      })();

      return matchSearch && matchStatus;
    });
  }, [questionBanks, searchQuery, statusFilter]);

  // Resume ongoing practice session immediately
  const handleResume = async (bank: StudentPracticeQuestionBank) => {
    try {
      const session = await startPracticeMutation.mutateAsync({
        modul_id: bank.modul_id || bank.id,
        force_new: false,
      });

      navigate(`/student/practices/${session.practice.id}`);
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Melanjutkan Latihan",
        `Gagal melanjutkan latihan: ${String(err)}`
      );
    }
  };

  // Open configuration modal to start a practice run (with stage, limit & random settings)
  const handleConfigureStart = (
    bank: StudentPracticeQuestionBank,
    forceNew = false,
    difficulty?: PracticeDifficulty
  ) => {
    setSelectedBankForModal({ bank, forceNew, difficulty });
  };

  // Submit start practice with difficulty, limit and random
  const handleConfirmStart = async (params: {
    modul_id?: string;
    question_bank_id?: string;
    difficulty?: PracticeDifficulty;
    force_new?: boolean;
    limit?: number;
    random?: boolean;
  }) => {
    try {
      const session = await startPracticeMutation.mutateAsync({
        modul_id: params.modul_id,
        question_bank_id: params.question_bank_id,
        difficulty: params.difficulty,
        force_new: params.force_new,
        limit: params.limit,
        random: true,
      });

      setSelectedBankForModal(null);
      navigate(`/student/practices/${session.practice.id}`);
    } catch (err: unknown) {
      showErrorAlert(
        "Gagal Memulai Latihan",
        `Gagal memulai latihan: ${String(err)}`
      );
    }
  };

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      {/* Module Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                <GraduationCap className="h-3.5 w-3.5" />
                {programName}
              </span>
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100 leading-tight">
              Ruang Latihan Soal Interaktif
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 sm:line-clamp-none">
              Koleksi bank soal resmi untuk latihan mandiri dengan koreksi instan dan pembahasan mendalam di setiap butir soal.
            </p>
          </div>

          {/* Module Meta Badges & Action */}
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-2.5 py-2 sm:px-3.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">
                Mata Pelajaran
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {stats.totalBanks} Modul
              </span>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50 px-2.5 py-2 sm:px-3.5 dark:border-slate-800 dark:bg-slate-800/50">
              <span className="block text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate">
                Total Selesai
              </span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {stats.completedAttempts}x Latihan
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-50 hover:bg-slate-100 px-2.5 py-2 sm:px-3.5 sm:py-3 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800 transition cursor-pointer text-left hover:underline"
            >
              <History className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Riwayat
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar & Search - Matching screenshot layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {statusFilters.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all shrink-0 cursor-pointer ${statusFilter === tab.key
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
            >
              {tab.key === "leaderboard" && (
                <Trophy className="h-3.5 w-3.5" />
              )}
              <span>{tab.label}</span>
              {"count" in tab && typeof tab.count === "number" && (
                <span
                  className={`rounded-md px-1.5 py-0.2 text-[10px] ${statusFilter === tab.key
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search Input (disembunyikan saat tab Leaderboard aktif) */}
        {statusFilter !== "leaderboard" && (
          <div className="w-full sm:w-80 shrink-0">
            <SearchInput
              value={searchQuery}
              onChange={(val) => setSearchQuery(val)}
              placeholder="Cari mata pelajaran atau modul..."
              className="py-2 text-xs"
              autoFocus={false}
            />
          </div>
        )}
      </div>

      {/* Main Content: Leaderboard Tab vs Grid of Bank Soal Cards */}
      {statusFilter === "leaderboard" ? (
        <div className="space-y-4">
          {/* Program & Modul Filter Pills untuk Leaderboard */}
          {(programOptions.length > 1 || modulOptions.length > 1) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              {programOptions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Program:
                  </span>
                  {programOptions.map((prog) => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => {
                        setLeaderboardProgramId(prog.id);
                        setLeaderboardModulId("all");
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        activeProgramId === prog.id
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {prog.name}
                    </button>
                  ))}
                </div>
              )}

              {modulOptions.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Modul:
                  </span>
                  <button
                    type="button"
                    onClick={() => setLeaderboardModulId("all")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      leaderboardModulId === "all"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Semua Modul
                  </button>
                  {modulOptions.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setLeaderboardModulId(mod.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        leaderboardModulId === mod.id
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {mod.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <PracticeLeaderboardView
            programId={activeProgramId || undefined}
            modulId={leaderboardModulId === "all" ? undefined : leaderboardModulId}
            programName={activeLeaderboardLabel}
          />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs animate-pulse dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="h-5 w-24 bg-slate-100 dark:bg-slate-800 rounded-lg" />
                <div className="h-6 w-3/4 bg-slate-100 dark:bg-slate-800 rounded-lg" />
                <div className="h-4 w-1/2 bg-slate-100 dark:bg-slate-800 rounded-md" />
              </div>
              <div className="h-10 w-full bg-slate-100 dark:bg-slate-800 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : filteredBanks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBanks.map((bank: StudentPracticeQuestionBank) => (
            <PracticeQuestionBankCard
              key={bank.id}
              bank={bank}
              onStart={handleConfigureStart}
              onResume={handleResume}
              isLoading={startPracticeMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-4 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-slate-800 text-blue-600 mb-3">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Tidak Ada Mata Pelajaran Ditemukan
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            {searchQuery
              ? `Tidak ada mata pelajaran yang sesuai dengan kata kunci "${searchQuery}".`
              : "Belum ada mata pelajaran latihan yang tersedia untuk program atau kelas Anda saat ini."}
          </p>
        </div>
      )}

      {/* Start Practice Configuration Modal (Limit & Random) */}
      <PracticeStartModal
        isOpen={Boolean(selectedBankForModal)}
        bank={selectedBankForModal?.bank || null}
        initialDifficulty={selectedBankForModal?.difficulty}
        forceNew={selectedBankForModal?.forceNew}
        onClose={() => setSelectedBankForModal(null)}
        onStart={handleConfirmStart}
        isLoading={startPracticeMutation.isPending}
      />

      {/* History Modal */}
      <PracticeHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        onSelectSession={(practiceId) => {
          navigate(`/student/practices/${practiceId}`);
        }}
      />
    </div>
  );
}

export default StudentPracticeListPage;
