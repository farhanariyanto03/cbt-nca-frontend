import {
  Award,
  BookOpen,
  Crown,
  Flame,
  Medal,
  Trophy,
} from "lucide-react";
import { usePracticeLeaderboard } from "../../hooks/usePractice";
import type { PracticeLeaderboardEntry } from "../../types/practice.types";
import {
  ConfettiAccentsSvg,
  GoldCrownSvg,
  GoldTrophySvg,
  LaurelWreathSvg,
  RankMedalSvg,
} from "./LeaderboardAssets";

interface PracticeLeaderboardViewProps {
  programId?: string;
  modulId?: string;
  programName: string;
}

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const AVATAR_GRADIENTS = [
  "from-blue-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-sky-600",
];

const getAvatarGradient = (seed: string) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
};

export function PracticeLeaderboardView({
  programId,
  modulId,
  programName,
}: PracticeLeaderboardViewProps) {
  const { data: entries = [], isLoading } = usePracticeLeaderboard({
    program_id: programId,
    modul_id: modulId,
    limit: 30,
  });

  const myEntry = entries.find((e) => e.is_me);
  const aboveMeEntry =
    myEntry && myEntry.rank > 1
      ? entries.find((e) => e.rank === myEntry.rank - 1)
      : undefined;
  const pointsGap =
    myEntry && aboveMeEntry
      ? Math.max(0, aboveMeEntry.total_points - myEntry.total_points)
      : 0;

  const first = entries.find((e) => e.rank === 1);
  const second = entries.find((e) => e.rank === 2);
  const third = entries.find((e) => e.rank === 3);

  // Desktop podium order: #2 (left), #1 (center), #3 (right)
  const podiumSlots: Array<{
    rank: 1 | 2 | 3;
    entry?: PracticeLeaderboardEntry;
    orderClass: string;
  }> = [
    { rank: 2 as const, entry: second, orderClass: "order-2 md:order-1" },
    { rank: 1 as const, entry: first, orderClass: "order-1 md:order-2" },
    { rank: 3 as const, entry: third, orderClass: "order-3 md:order-3" },
  ].filter((slot) => Boolean(slot.entry));

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-300 dark:border-amber-800 shadow-2xs">
          <Crown className="h-4.5 w-4.5" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
          <Medal className="h-4.5 w-4.5" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400 border border-orange-300 dark:border-orange-800">
          <Medal className="h-4.5 w-4.5" />
        </div>
      );
    }
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs font-black text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700 tabular-nums">
        #{rank}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`${i === 2 ? "h-48" : "h-40"} rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 animate-pulse`}
            />
          ))}
        </div>
        <div className="h-64 rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 animate-pulse" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-4 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 mb-3">
          <Trophy className="h-7 w-7" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
          Belum Ada Peringkat di {programName}
        </h3>
        <p className="mt-1 text-xs text-slate-400 max-w-md">
          Jadilah yang pertama menyelesaikan latihan soal pada program ini untuk meraih posisi puncak di Leaderboard!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Info & My Rank Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-r from-white via-blue-50/50 to-blue-100/70 p-5 sm:p-6 shadow-xs dark:border-blue-900/50 dark:from-slate-900 dark:via-blue-950/20 dark:to-blue-900/30">
        {/* Confetti Accent */}
        <ConfettiAccentsSvg className="pointer-events-none absolute right-2 top-0 h-full w-72 opacity-80 dark:opacity-40" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left Header */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/20 shrink-0">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  Leaderboard Akumulasi • {programName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-200/80 dark:bg-amber-950/60 dark:border-amber-800/60 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                  Semua Modul
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                Total poin dihitung dari akumulasi poin terbaik Anda di setiap modul & tahapan pada program ini.
              </p>
            </div>
          </div>

          {/* Right: My Rank Floating Card + Motivational Pill */}
          {myEntry && (
            <div className="relative flex flex-col items-center lg:items-end shrink-0 pb-3 lg:pb-0">
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 rounded-2xl border border-blue-200/90 bg-white/95 px-4 sm:px-5 py-3 shadow-sm backdrop-blur-xs dark:border-blue-800/70 dark:bg-slate-900/95">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Peringkat Anda
                  </span>
                  <span className="text-xl font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    #{myEntry.rank}
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total Poin
                  </span>
                  <span className="text-sm sm:text-base font-black text-slate-900 dark:text-slate-100 tabular-nums">
                    {myEntry.total_points.toLocaleString("id-ID")} Poin
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Rata-rata Nilai
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {myEntry.avg_score}
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
                <div className="hidden sm:block">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Streak
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm sm:text-base font-extrabold text-orange-500 tabular-nums">
                    <Flame className="h-4 w-4 fill-orange-400 text-orange-500" />
                    {myEntry.max_streak} Streak
                  </span>
                </div>
              </div>

              {/* Motivational Pill */}
              <div className="-mt-2.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white px-3.5 py-1 text-[11px] font-bold text-slate-700 shadow-xs dark:border-blue-800/70 dark:bg-slate-800 dark:text-slate-200">
                {myEntry.rank === 1 ? (
                  <span>Kamu di puncak klasemen! Pertahankan posisimu! 🏆</span>
                ) : pointsGap === 0 ? (
                  <span>
                    Poin imbang dengan #{myEntry.rank - 1}, sedikit lagi menyalip! 🔥
                  </span>
                ) : (
                  <span>
                    Hanya selisih{" "}
                    <strong className="text-blue-600 dark:text-blue-400">
                      {pointsGap.toLocaleString("id-ID")} poin
                    </strong>{" "}
                    dari #{myEntry.rank - 1}!
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top 3 Gamified Podium */}
      {podiumSlots.length > 0 && (
        <div className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-5 items-end">
            {podiumSlots.map(({ rank, entry, orderClass }) => {
              if (!entry) return null;
              const isFirst = rank === 1;
              const isSecond = rank === 2;

              const cardClasses = isFirst
                ? "border-amber-300/90 bg-gradient-to-b from-amber-50 via-yellow-50/70 to-amber-100/50 shadow-lg shadow-amber-500/10 dark:border-amber-600/70 dark:from-amber-950/50 dark:via-yellow-950/30 dark:to-slate-900"
                : isSecond
                  ? "border-slate-300/90 bg-gradient-to-b from-slate-50 via-white to-slate-100/80 shadow-md shadow-slate-500/5 dark:border-slate-700 dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-900"
                  : "border-orange-300/80 bg-gradient-to-b from-orange-50/90 via-amber-50/40 to-orange-100/60 shadow-md shadow-orange-500/5 dark:border-orange-800/70 dark:from-orange-950/40 dark:via-slate-900 dark:to-slate-900";

              const avatarRing = isFirst
                ? "ring-amber-400 dark:ring-amber-500"
                : isSecond
                  ? "ring-slate-300 dark:ring-slate-600"
                  : "ring-orange-300 dark:ring-orange-600";

              const wreathColor = isFirst
                ? "text-amber-400/80 dark:text-amber-500/50"
                : isSecond
                  ? "text-slate-300 dark:text-slate-600"
                  : "text-orange-300/85 dark:text-orange-700/60";

              const pedestalTop = isFirst
                ? "from-amber-200 via-yellow-100 to-amber-200 dark:from-amber-700/80 dark:via-amber-600/70 dark:to-amber-700/80 border-amber-300 dark:border-amber-600"
                : isSecond
                  ? "from-slate-200 via-slate-100 to-slate-200 dark:from-slate-700 dark:via-slate-600 dark:to-slate-700 border-slate-300 dark:border-slate-600"
                  : "from-orange-200 via-amber-100 to-orange-200 dark:from-orange-800/80 dark:via-orange-700/70 dark:to-orange-800/80 border-orange-300 dark:border-orange-700";

              const pedestalBody = isFirst
                ? "from-amber-400 via-yellow-400 to-amber-500 dark:from-amber-700 dark:via-amber-600 dark:to-amber-800 text-amber-950 dark:text-amber-100 h-11"
                : isSecond
                  ? "from-slate-300 via-slate-200 to-slate-400 dark:from-slate-700 dark:via-slate-600 dark:to-slate-800 text-slate-700 dark:text-slate-100 h-8"
                  : "from-orange-300 via-amber-300 to-orange-400 dark:from-orange-800 dark:via-orange-700 dark:to-orange-900 text-orange-950 dark:text-orange-100 h-7";

              return (
                <div
                  key={entry.profile_id}
                  className={`relative flex flex-col items-center ${orderClass}`}
                >
                  {/* Decorative Laurel Wreaths behind card edges */}
                  <LaurelWreathSvg
                    side="left"
                    colorClass={wreathColor}
                    className={`pointer-events-none absolute -left-2.5 bottom-9 z-0 ${
                      isFirst ? "h-20 w-9" : "h-16 w-7"
                    }`}
                  />
                  <LaurelWreathSvg
                    side="right"
                    colorClass={wreathColor}
                    className={`pointer-events-none absolute -right-2.5 bottom-9 z-0 ${
                      isFirst ? "h-20 w-9" : "h-16 w-7"
                    }`}
                  />

                  {/* Main Podium Card */}
                  <div
                    className={`relative z-10 w-[94%] rounded-3xl border px-4 py-4 sm:px-5 sm:py-5 transition-transform duration-200 hover:-translate-y-0.5 ${cardClasses} ${
                      entry.is_me ? "ring-2 ring-blue-500/50" : ""
                    }`}
                  >
                    {/* Top-right Trophy or Medal Badge */}
                    <div className="pointer-events-none absolute -right-2 -top-4">
                      {isFirst ? (
                        <GoldTrophySvg className="h-14 w-14 drop-shadow-sm" />
                      ) : isSecond ? (
                        <RankMedalSvg variant="silver" className="h-12 w-12 drop-shadow-xs" />
                      ) : (
                        <RankMedalSvg variant="bronze" className="h-12 w-12 drop-shadow-xs" />
                      )}
                    </div>

                    <div className="flex items-center gap-3.5 pr-9">
                      {/* Avatar with optional Gold Crown */}
                      <div className="relative shrink-0">
                        {isFirst && (
                          <GoldCrownSvg className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 h-8 w-9 drop-shadow-xs" />
                        )}
                        <div
                          className={`flex ${
                            isFirst ? "h-14 w-14 text-base" : "h-12 w-12 text-sm"
                          } items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
                            entry.profile_id || entry.name
                          )} font-black text-white ring-4 ${avatarRing} shadow-sm`}
                        >
                          {getInitials(entry.name)}
                        </div>
                      </div>

                      {/* Name & Points */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p
                            className={`${
                              isFirst ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                            } font-extrabold text-slate-900 dark:text-slate-100 truncate`}
                          >
                            {entry.name}
                          </p>
                          {entry.is_me && (
                            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
                              Anda
                            </span>
                          )}
                        </div>

                        <p
                          className={`${
                            isFirst ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                          } font-black tracking-tight text-slate-900 dark:text-white leading-tight mt-0.5 tabular-nums`}
                        >
                          {entry.total_points.toLocaleString("id-ID")}{" "}
                          <span className="text-xs sm:text-sm font-extrabold text-slate-600 dark:text-slate-300">
                            Poin
                          </span>
                        </p>

                        {/* Compact Stats Row */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {entry.avg_score} Rata-Rata
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3 w-3 text-slate-400" />
                            {entry.completed_moduls} Modul ({entry.completed_stages} Tahap)
                          </span>
                          <span className="inline-flex items-center gap-0.5 font-semibold text-orange-600 dark:text-orange-400">
                            <Flame className="h-3 w-3 fill-orange-400 text-orange-500" />
                            {entry.max_streak} Streak
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3D Podium Pedestal */}
                  <div className="relative z-10 -mt-1.5 w-full">
                    <div
                      className={`mx-auto h-2.5 w-[98%] rounded-t-xl border-x border-t bg-gradient-to-r ${pedestalTop}`}
                    />
                    <div
                      className={`flex w-full items-center justify-center rounded-b-2xl bg-gradient-to-r font-black text-sm tracking-wide shadow-sm ${pedestalBody}`}
                    >
                      #{rank}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Peringkat Siswa ({entries.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Diurutkan berdasarkan Total Poin tertinggi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Peringkat</th>
                <th className="px-5 py-3">Nama Siswa</th>
                <th className="px-5 py-3">Modul Selesai</th>
                <th className="px-5 py-3">Rata-rata Nilai</th>
                <th className="px-5 py-3">Streak Terbaik</th>
                <th className="px-5 py-3 text-right">Total Poin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {entries.map((entry: PracticeLeaderboardEntry) => (
                <tr
                  key={entry.profile_id}
                  className={
                    entry.is_me
                      ? "bg-blue-50/70 dark:bg-blue-950/30"
                      : "hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                  }
                >
                  <td className="px-5 py-3.5">{getRankBadge(entry.rank)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
                          entry.profile_id || entry.name
                        )} text-[11px] font-bold text-white shrink-0`}
                      >
                        {getInitials(entry.name)}
                      </div>
                      <span
                        className={`font-bold ${
                          entry.is_me
                            ? "text-blue-700 dark:text-blue-300"
                            : "text-slate-900 dark:text-slate-100"
                        }`}
                      >
                        {entry.name}
                      </span>
                      {entry.is_me && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          Anda
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 font-medium">
                    {entry.completed_moduls} Modul{" "}
                    <span className="text-slate-400">
                      ({entry.completed_stages} Tahap)
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {entry.avg_score}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 font-semibold text-orange-500 tabular-nums">
                      <Flame className="h-3.5 w-3.5" />
                      {entry.max_streak}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800 px-2.5 py-1 text-xs font-black text-blue-700 dark:text-blue-300 tabular-nums">
                      {entry.total_points.toLocaleString("id-ID")} Poin
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
