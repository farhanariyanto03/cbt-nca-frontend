import React from "react";

export const GoldCrownSvg: React.FC<{ className?: string }> = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 64 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="crownGold" x1="8" y1="6" x2="56" y2="42" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFE566" />
        <stop offset="0.5" stopColor="#F5B800" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="crownBand" x1="10" y1="36" x2="54" y2="44" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F59E0B" />
        <stop offset="0.5" stopColor="#FDE047" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <path
      d="M8 38L4 14L20 25L32 7L44 25L60 14L56 38H8Z"
      fill="url(#crownGold)"
      stroke="#B45309"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <rect x="8" y="36" width="48" height="7" rx="3.5" fill="url(#crownBand)" stroke="#B45309" strokeWidth="2" />
    <circle cx="32" cy="6" r="3.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" />
    <circle cx="4" cy="13" r="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" />
    <circle cx="60" cy="13" r="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" />
    <circle cx="32" cy="27" r="3" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />
    <circle cx="20" cy="31" r="2.2" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1" />
    <circle cx="44" cy="31" r="2.2" fill="#10B981" stroke="#065F46" strokeWidth="1" />
  </svg>
);

export const GoldTrophySvg: React.FC<{ className?: string }> = ({ className = "h-12 w-12" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="trophyCup" x1="16" y1="10" x2="48" y2="42" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF08A" />
        <stop offset="0.45" stopColor="#FACC15" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="trophyBase" x1="20" y1="48" x2="44" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#92400E" />
        <stop offset="1" stopColor="#451A03" />
      </linearGradient>
    </defs>
    {/* Sparkles */}
    <path d="M54 8L55.5 11.5L59 13L55.5 14.5L54 18L52.5 14.5L49 13L52.5 11.5L54 8Z" fill="#FACC15" />
    <path d="M10 12L11 14.5L13.5 15.5L11 16.5L10 19L9 16.5L6.5 15.5L9 14.5L10 12Z" fill="#FDE047" />
    {/* Handles */}
    <path d="M19 16H12C12 25 15 30 21 31" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M45 16H52C52 25 49 30 43 31" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
    {/* Cup */}
    <path
      d="M18 11H46V24C46 33 40 39 32 39C24 39 18 33 18 24V11Z"
      fill="url(#trophyCup)"
      stroke="#B45309"
      strokeWidth="2.2"
    />
    {/* Highlight */}
    <path d="M23 15V24C23 28 25 32 28 34" stroke="#FEF9C3" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
    {/* Stem */}
    <path d="M28 39H36V47H28V39Z" fill="#EAB308" stroke="#B45309" strokeWidth="1.8" />
    <path d="M23 47H41L43 51H21L23 47Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round" />
    {/* Base */}
    <rect x="19" y="51" width="26" height="7" rx="2.5" fill="url(#trophyBase)" />
    {/* Star on cup */}
    <path
      d="M32 17L33.9 21L38.2 21.6L35.1 24.6L35.8 28.9L32 26.9L28.2 28.9L28.9 24.6L25.8 21.6L30.1 21L32 17Z"
      fill="#FFFBEB"
      opacity="0.9"
    />
  </svg>
);

export const RankMedalSvg: React.FC<{ variant: "silver" | "bronze"; className?: string }> = ({
  variant,
  className = "h-11 w-11",
}) => {
  const isSilver = variant === "silver";
  const gradId = isSilver ? "medalSilver" : "medalBronze";
  const c1 = isSilver ? "#F8FAFC" : "#FED7AA";
  const c2 = isSilver ? "#CBD5E1" : "#EA580C";
  const c3 = isSilver ? "#64748B" : "#9A3412";
  const stroke = isSilver ? "#475569" : "#7C2D12";
  const ribbon1 = isSilver ? "#94A3B8" : "#C2410C";
  const ribbon2 = isSilver ? "#64748B" : "#9A3412";

  return (
    <svg viewBox="0 0 56 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="10" y1="6" x2="46" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor={c1} />
          <stop offset="0.5" stopColor={c2} />
          <stop offset="1" stopColor={c3} />
        </linearGradient>
      </defs>
      {/* Ribbons */}
      <path d="M18 36L12 58L22 52L27 59L28 38Z" fill={ribbon1} />
      <path d="M38 36L44 58L34 52L29 59L28 38Z" fill={ribbon2} />
      {/* Medal Outer Ring */}
      <circle cx="28" cy="24" r="19" fill={`url(#${gradId})`} stroke={stroke} strokeWidth="2.2" />
      <circle cx="28" cy="24" r="14" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.65" />
      {/* Star */}
      <path
        d="M28 14L30.6 19.3L36.5 20.1L32.2 24.3L33.2 30.1L28 27.3L22.8 30.1L23.8 24.3L19.5 20.1L25.4 19.3L28 14Z"
        fill="#FFFFFF"
        opacity="0.92"
      />
    </svg>
  );
};

export const LaurelWreathSvg: React.FC<{
  side: "left" | "right";
  colorClass?: string;
  className?: string;
}> = ({ side, colorClass = "text-amber-400/70", className = "h-16 w-8" }) => (
  <svg
    viewBox="0 0 36 80"
    fill="currentColor"
    className={`${colorClass} ${side === "right" ? "-scale-x-100" : ""} ${className}`}
    aria-hidden="true"
  >
    <path d="M26 74C16 64 12 48 14 28C15 18 19 10 24 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    <ellipse cx="14" cy="14" rx="4.5" ry="2.2" transform="rotate(-35 14 14)" />
    <ellipse cx="10" cy="25" rx="5" ry="2.3" transform="rotate(-25 10 25)" />
    <ellipse cx="8" cy="37" rx="5.2" ry="2.4" transform="rotate(-12 8 37)" />
    <ellipse cx="9" cy="49" rx="5.2" ry="2.4" transform="rotate(6 9 49)" />
    <ellipse cx="13" cy="61" rx="5" ry="2.3" transform="rotate(24 13 61)" />
    <ellipse cx="22" cy="19" rx="4.2" ry="2" transform="rotate(28 22 19)" />
    <ellipse cx="19" cy="31" rx="4.5" ry="2.1" transform="rotate(22 19 31)" />
    <ellipse cx="18" cy="43" rx="4.5" ry="2.1" transform="rotate(14 18 43)" />
    <ellipse cx="20" cy="55" rx="4.4" ry="2" transform="rotate(4 20 55)" />
  </svg>
);

export const ConfettiAccentsSvg: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg viewBox="0 0 320 120" fill="none" className={className} aria-hidden="true">
    <circle cx="36" cy="24" r="3" fill="#FACC15" opacity="0.7" />
    <rect x="74" y="14" width="8" height="4" rx="2" transform="rotate(32 74 14)" fill="#60A5FA" opacity="0.7" />
    <path d="M126 16C130 20 126 26 132 30" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    <circle cx="176" cy="20" r="2.5" fill="#F472B6" opacity="0.7" />
    <rect x="220" y="10" width="9" height="4" rx="2" transform="rotate(-25 220 10)" fill="#FBBF24" opacity="0.75" />
    <path d="M275 18L277 22L281 24L277 26L275 30L273 26L269 24L273 22L275 18Z" fill="#60A5FA" opacity="0.75" />
    <circle cx="295" cy="64" r="3.5" fill="#FB923C" opacity="0.65" />
    <rect x="44" y="88" width="8" height="3.5" rx="1.75" transform="rotate(-18 44 88)" fill="#34D399" opacity="0.65" />
    <circle cx="242" cy="96" r="2.5" fill="#A78BFA" opacity="0.7" />
    <path d="M18 62L19.5 65L22.5 66.5L19.5 68L18 71L16.5 68L13.5 66.5L16.5 65L18 62Z" fill="#FACC15" opacity="0.75" />
  </svg>
);
