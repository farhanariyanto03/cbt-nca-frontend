import { useState, useMemo } from "react";
import {
  Trophy,
  Medal,
  Award,
  Users,
  Search,
  X,
  BarChart2,
  Clock,
  AlertCircle,
  Loader2,
  Crown,
  RotateCw,
} from "lucide-react";
import { useExamLeaderboard } from "@/features/operasional/exam/hooks/useExams";
import type { ExamLeaderboardItem } from "@/features/operasional/exam/types/exam.type";
import { useRateLimitedRefresh } from "@/hooks/useRateLimitedRefresh";

interface ExamLeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string;
  examTitle?: string;
}

// Helper: initials from name
function getInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ExamLeaderboardModal({
  isOpen,
  onClose,
  examId,
  examTitle,
}: ExamLeaderboardModalProps) {
  const [search, setSearch] = useState("");
  const { data: response, isLoading, isError, refetch } = useExamLeaderboard(
    isOpen ? examId : null
  );

  // Hook rate-limited refresh with 5-click cooldown protection
  const {
    handleRefresh,
    isRefreshing,
    cooldownSeconds,
    lastUpdated,
  } = useRateLimitedRefresh({
    onRefresh: async () => {
      await refetch();
    },
    storageKey: `leaderboard_refresh_${examId}`,
    maxAttempts: 5,
    windowMs: 30000,
    cooldownSeconds: 30,
    successMessage: "Papan peringkat berhasil diperbarui",
  });

  const leaderboardData = response?.data;
  const showResult = leaderboardData?.show_leaderboard ?? leaderboardData?.show_result ?? true;
  const rankings = useMemo(() => leaderboardData?.rankings || [], [leaderboardData?.rankings]);
  const podium = leaderboardData?.podium;
  const myRank = leaderboardData?.my_rank;

  const maxScore = useMemo(() => {
    return Math.max(100, leaderboardData?.highest_score ?? 100);
  }, [leaderboardData?.highest_score]);

  const filteredRankings = useMemo(() => {
    if (!search.trim()) return rankings;
    const q = search.toLowerCase();
    return rankings.filter((item) => item.name.toLowerCase().includes(q));
  }, [rankings, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <style>{`
        @keyframes stickerFloat {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-4px) rotate(2deg); }
        }
        @keyframes stickerBounce {
          0%, 100% { transform: translateY(0px) rotate(2deg); }
          50% { transform: translateY(-3px) rotate(-1deg); }
        }
        @keyframes confettiFloat {
          0%, 100% { opacity: 0.3; transform: scale(0.9) translateY(0); }
          50% { opacity: 0.9; transform: scale(1.15) translateY(-2px); }
        }
        .anim-sticker-float {
          animation: stickerFloat 3.2s ease-in-out infinite;
        }
        .anim-sticker-bounce {
          animation: stickerBounce 2.6s ease-in-out infinite;
        }
        .anim-confetti {
          animation: confettiFloat 2.4s ease-in-out infinite;
        }
      `}</style>

      <div
        className="relative w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
        style={{ maxHeight: "88vh" }}
      >
        {/* Modal Header - Clean & compact */}
        <div className="relative z-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 px-5 sm:px-6 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Trophy icon */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm ring-2 ring-amber-300 dark:ring-amber-500/40">
                <Trophy className="h-6 w-6 text-white" />
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-yellow-300 text-[9px] text-amber-950 font-black shadow-xs">
                  ★
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
                    Papan Peringkat
                  </h3>
                  {/* Floating Sticker Badge */}
                  <span className="anim-sticker-float inline-flex items-center gap-1 rounded-full border border-amber-300 dark:border-amber-600 bg-amber-400/90 px-2 py-0.5 text-[10px] font-black text-amber-950 shadow-xs select-none">
                    <span>HALL OF FAME</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[220px] sm:max-w-md font-medium">
                  {leaderboardData?.exam_title || examTitle || "Peringkat Peserta Ujian"}
                </p>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || cooldownSeconds > 0}
                title={
                  cooldownSeconds > 0
                    ? `Tunggu ${cooldownSeconds} detik sebelum refresh kembali`
                    : "Perbarui peringkat terkini"
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition cursor-pointer active:scale-95 ${
                  cooldownSeconds > 0
                    ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-400 cursor-not-allowed opacity-90"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs"
                }`}
              >
                <RotateCw
                  className={`h-3.5 w-3.5 ${
                    isRefreshing ? "animate-spin text-indigo-600 dark:text-indigo-400" : ""
                  }`}
                />
                <span className="hidden sm:inline">
                  {cooldownSeconds > 0 ? `Tunggu ${cooldownSeconds}s` : "Perbarui"}
                </span>
                {cooldownSeconds > 0 && (
                  <span className="sm:hidden font-mono text-[11px] font-bold">
                    {cooldownSeconds}s
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Compact Stats Pill Bar (Saves vertical space and looks neat in Light & Dark Mode) */}
          {!isLoading && !isError && showResult && rankings.length > 0 && (
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-850/80 px-3 py-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Users className="h-3.5 w-3.5 text-blue-500" />
                <span className="text-slate-400 text-[11px]">Total:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {leaderboardData?.total_participants ?? 0} Peserta
                </span>
              </div>
              <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <BarChart2 className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-slate-400 text-[11px]">Rata-rata:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {leaderboardData?.average_score ?? 0}
                </span>
              </div>
              <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-slate-400 text-[11px]">Tertinggi:</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {leaderboardData?.highest_score ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900">
          <div className="p-4 sm:p-5 space-y-4">
            {isLoading ? (
              <div className="py-20 text-center space-y-3">
                <Loader2 className="h-9 w-9 animate-spin text-slate-400 dark:text-slate-500 mx-auto" />
                <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                  Memuat data peringkat...
                </p>
              </div>
            ) : isError ? (
              <div className="py-16 text-center space-y-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 mx-auto border border-rose-200 dark:border-rose-900/50">
                  <AlertCircle className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Gagal memuat papan peringkat
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Koneksi terganggu atau sesi kedaluwarsa
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 px-4 py-2 text-xs font-bold text-white transition cursor-pointer shadow-xs"
                >
                  Coba Lagi
                </button>
              </div>
            ) : !showResult ? (
              <div className="py-16 text-center max-w-md mx-auto space-y-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 mx-auto border border-amber-200 dark:border-amber-900/60">
                  <Trophy className="h-7 w-7" />
                </div>
                <h4 className="text-sm sm:text-base font-black text-slate-800 dark:text-slate-200">
                  Peringkat Belum Dipublikasikan
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed px-4">
                  Pengajar belum mengaktifkan opsi tampil hasil untuk ujian ini. Silakan cek kembali setelah evaluasi selesai.
                </p>
              </div>
            ) : rankings.length === 0 ? (
              <div className="py-16 text-center max-w-md mx-auto space-y-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto">
                  <Users className="h-7 w-7" />
                </div>
                <h4 className="text-sm sm:text-base font-black text-slate-800 dark:text-slate-200">
                  Belum Ada Peserta Selesai
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Papan peringkat akan terisi otomatis saat peserta mulai menyelesaikan ujian.
                </p>
              </div>
            ) : (
              <>
                {/* Top 3 Podium Showcase */}
                {podium && (podium.first || podium.second || podium.third) && (
                  <div className="relative rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5 overflow-hidden">
                    {/* Floating festive confetti */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
                      <span className="anim-confetti absolute top-2.5 left-5 text-amber-400 text-xs">✦</span>
                      <span className="anim-confetti absolute top-3.5 right-6 text-indigo-400 text-xs" style={{ animationDelay: "0.8s" }}>★</span>
                      <span className="anim-confetti absolute bottom-3 left-8 text-emerald-400 text-[10px]" style={{ animationDelay: "1.4s" }}>✦</span>
                      <span className="anim-confetti absolute bottom-4 right-8 text-rose-400 text-[10px]" style={{ animationDelay: "2s" }}>★</span>
                    </div>

                    {/* Podium header label */}
                    <div className="relative text-center mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        <Trophy className="h-3 w-3 text-amber-500" />
                        <span>Podium Juara</span>
                      </span>
                    </div>

                    {/* Podium columns */}
                    <div className="relative flex items-end justify-center gap-2.5 sm:gap-4 pt-2">
                      {/* #2 Silver — Left */}
                      <PodiumSlot rank={2} item={podium.second} />
                      {/* #1 Gold — Center */}
                      <PodiumSlot rank={1} item={podium.first} />
                      {/* #3 Bronze — Right */}
                      <PodiumSlot rank={3} item={podium.third} />
                    </div>
                  </div>
                )}

                {/* My Rank Highlight Card (Clean & balanced for both Light & Dark Mode) */}
                {myRank && (
                  <div className="relative rounded-2xl border-2 border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/80 dark:bg-indigo-950/40 p-3.5 sm:p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Rank badge */}
                        <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black text-lg sm:text-xl shadow-xs">
                          #{myRank.rank}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                              Peringkat Anda
                            </span>
                            {/* Personal achievement sticker */}
                            <span className="anim-sticker-bounce inline-flex items-center gap-0.5 rounded-full border border-amber-300 bg-amber-400 px-2 py-0.2 text-[9px] font-black text-amber-950 shadow-xs">
                              {myRank.rank === 1
                                ? "PERINGKAT 1!"
                                : myRank.rank <= 3
                                ? "PODIUM!"
                                : myRank.rank <= 10
                                ? "TOP 10!"
                                : "SELESAI"}
                            </span>
                          </div>
                          <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-slate-100 truncate mt-0.5">
                            {myRank.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3 text-slate-400" />
                            {myRank.duration_formatted}
                          </span>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 block uppercase tracking-wider">
                          Skor
                        </span>
                        <span className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums leading-none">
                          {myRank.score}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">poin</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* All Participants Section - Polished Card-Based Design */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 text-amber-500" />
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                        Semua Peserta
                        <span className="ml-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-slate-600 dark:text-slate-400 normal-case font-bold text-[11px]">
                          {filteredRankings.length}
                        </span>
                      </h4>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-44 sm:w-56">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Cari peserta..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 py-1.5 pl-8.5 pr-7 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none transition"
                      />
                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Leaderboard Cards List */}
                  <div className="space-y-2">
                    {filteredRankings.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                        Tidak ada peserta yang cocok dengan &quot;{search}&quot;.
                      </div>
                    ) : (
                      filteredRankings.map((student) => {
                        const isMe = myRank?.profile_id === student.profile_id;
                        const isGold = student.rank === 1;
                        const isSilver = student.rank === 2;
                        const isBronze = student.rank === 3;
                        const scorePercent = Math.min(
                          100,
                          Math.max(0, (student.score / maxScore) * 100)
                        );

                        // Card borders & backgrounds
                        const cardStyle = isMe
                          ? "bg-indigo-50/90 dark:bg-indigo-950/40 border-2 border-indigo-300 dark:border-indigo-700 shadow-xs"
                          : isGold
                          ? "bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 hover:bg-amber-50/80"
                          : isSilver
                          ? "bg-slate-50/60 dark:bg-slate-850/40 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50"
                          : isBronze
                          ? "bg-orange-50/40 dark:bg-orange-950/15 border border-orange-200/70 dark:border-orange-900/30 hover:bg-orange-50/70"
                          : "bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:bg-slate-50/60 dark:hover:bg-slate-800/40";

                        // Rank number badge styling
                        const badgeStyle = isGold
                          ? "bg-amber-400 text-amber-950 ring-2 ring-amber-300 font-black shadow-xs"
                          : isSilver
                          ? "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 ring-1 ring-slate-300 dark:ring-slate-600 font-black"
                          : isBronze
                          ? "bg-amber-700 text-white ring-1 ring-amber-600 font-black shadow-xs"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700";

                        // Progress bar fill color
                        const progressFill =
                          student.score >= 80
                            ? "bg-emerald-500"
                            : student.score >= 60
                            ? "bg-amber-500"
                            : "bg-rose-500";

                        return (
                          <div
                            key={student.exam_student_id}
                            className={`rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3 transition-all duration-150 ${cardStyle}`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {/* Rank position pill */}
                              <div
                                className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl text-xs sm:text-sm ${badgeStyle}`}
                              >
                                {isGold ? (
                                  <Crown className="h-4 w-4 text-amber-950 fill-amber-950" />
                                ) : isSilver ? (
                                  <Medal className="h-4 w-4 text-slate-700 dark:text-slate-200" />
                                ) : isBronze ? (
                                  <Award className="h-4 w-4 text-white" />
                                ) : (
                                  student.rank
                                )}
                              </div>

                              {/* Student details */}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate max-w-[140px] sm:max-w-xs">
                                    {student.name}
                                  </span>
                                  {isMe && (
                                    <span className="rounded-full bg-indigo-600 text-white px-2 py-0.2 text-[9px] font-black shrink-0 shadow-xs">
                                      Anda
                                    </span>
                                  )}
                                </div>
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                                  <Clock className="h-3 w-3 text-slate-400" />
                                  {student.duration_formatted}
                                </span>
                              </div>
                            </div>

                            {/* Score & Mini Visual Progress Bar */}
                            <div className="text-right shrink-0 pl-2">
                              <div className="flex items-baseline justify-end gap-1">
                                <span
                                  className={`text-base sm:text-lg font-black tabular-nums leading-none ${
                                    isGold
                                      ? "text-amber-600 dark:text-amber-400"
                                      : isSilver
                                      ? "text-slate-700 dark:text-slate-300"
                                      : isBronze
                                      ? "text-amber-700 dark:text-amber-500"
                                      : isMe
                                      ? "text-indigo-600 dark:text-indigo-400"
                                      : "text-slate-800 dark:text-slate-200"
                                  }`}
                                >
                                  {student.score}
                                </span>
                                <span className="text-[10px] font-medium text-slate-400">pts</span>
                              </div>

                              {/* Mini Accuracy Bar */}
                              <div className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1.5 ml-auto">
                                <div
                                  className={`h-full rounded-full ${progressFill} transition-all duration-300`}
                                  style={{ width: `${scorePercent}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="relative z-10 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 px-5 py-3 flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 hidden sm:block">
            {lastUpdated
              ? `Terakhir diperbarui: ${lastUpdated}`
              : rankings.length > 0
              ? `${rankings.length} peserta terdaftar`
              : ""}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs active:scale-95"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Compact & Solid Podium Slot Component ───────────────────────────────────

interface PodiumSlotProps {
  rank: 1 | 2 | 3;
  item: ExamLeaderboardItem | null;
}

function PodiumSlot({ rank, item }: PodiumSlotProps) {
  const isGold = rank === 1;

  // Solid, clean architectural styling without dark gradients
  const config = {
    1: {
      pedestalHeight: "h-24 sm:h-28",
      pedestalBg:
        "bg-amber-100/90 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-500 shadow-sm",
      badgeBg: "bg-amber-500 text-white font-black",
      label: "EMAS",
      scoreBadge: "bg-amber-500 text-white",
      avatarRing: "ring-2 ring-amber-400",
      avatarBg: "bg-amber-200 text-amber-950",
      nameColor: "text-slate-900 dark:text-slate-100",
      icon: <Crown className="h-5 w-5 text-amber-500 fill-amber-400 mx-auto" />,
    },
    2: {
      pedestalHeight: "h-18 sm:h-22",
      pedestalBg:
        "bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600",
      badgeBg: "bg-slate-400 dark:bg-slate-600 text-white font-black",
      label: "PERAK",
      scoreBadge: "bg-slate-500 text-white",
      avatarRing: "ring-2 ring-slate-300 dark:ring-slate-600",
      avatarBg: "bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200",
      nameColor: "text-slate-800 dark:text-slate-200",
      icon: <Medal className="h-4 w-4 text-slate-400 dark:text-slate-300 mx-auto" />,
    },
    3: {
      pedestalHeight: "h-14 sm:h-18",
      pedestalBg:
        "bg-orange-50 dark:bg-orange-950/30 border-2 border-orange-200 dark:border-orange-800/60",
      badgeBg: "bg-amber-700 text-white font-black",
      label: "PERUNGGU",
      scoreBadge: "bg-amber-700 text-white",
      avatarRing: "ring-2 ring-orange-300 dark:ring-orange-800",
      avatarBg: "bg-orange-100 dark:bg-orange-900/50 text-orange-900 dark:text-orange-200",
      nameColor: "text-slate-800 dark:text-slate-200",
      icon: <Award className="h-4 w-4 text-amber-600 mx-auto" />,
    },
  }[rank];

  if (!item) {
    return (
      <div className="flex flex-col items-center w-24 sm:w-28 opacity-35 select-none">
        <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 mb-1.5" />
        <div
          className={`w-full ${config.pedestalHeight} rounded-t-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center`}
        >
          <span className="text-xs font-bold text-slate-400">#{rank}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-24 sm:w-28 text-center group">
      {/* Icon + Avatar + Name + Score */}
      <div className="mb-1.5 space-y-1 w-full px-1">
        <div className="transition-transform group-hover:scale-110 duration-200">
          {config.icon}
        </div>

        {/* Initials Avatar */}
        <div
          className={`mx-auto flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-xs font-black ${config.avatarBg} ${config.avatarRing} shadow-xs select-none`}
        >
          {getInitials(item.name)}
        </div>

        {/* Name */}
        <p
          className={`text-[11px] sm:text-xs font-black ${config.nameColor} truncate leading-tight mt-0.5`}
          title={item.name}
        >
          {item.name}
        </p>

        {/* Score pill */}
        <span
          className={`inline-block text-[10px] sm:text-[11px] font-black px-2 py-0.2 rounded-full ${config.scoreBadge} shadow-xs tabular-nums`}
        >
          {item.score} pts
        </span>
      </div>

      {/* Pedestal Block */}
      <div
        className={`relative w-full ${config.pedestalHeight} rounded-t-2xl ${config.pedestalBg} flex flex-col items-center justify-start pt-2 transition-transform group-hover:-translate-y-1 duration-200`}
      >
        {/* Floating Die-cut Sticker on Juara 1 */}
        {isGold && (
          <div className="anim-sticker-bounce absolute -top-3 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap select-none">
            <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300 bg-amber-400 px-2 py-0.2 text-[9px] font-black text-amber-950 shadow-xs">
              JUARA 1
            </span>
          </div>
        )}

        {/* Rank Badge */}
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-black ${config.badgeBg} shadow-xs`}
        >
          {rank}
        </span>
        <span className="text-[8px] uppercase tracking-wider mt-1 font-bold text-slate-500 dark:text-slate-400">
          {config.label}
        </span>
      </div>
    </div>
  );
}
