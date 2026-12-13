import * as React from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRateLimitedRefresh } from "@/hooks/useRateLimitedRefresh";
import { cn } from "@/lib/utils";

export interface ButtonRefreshProps
  extends Omit<React.ComponentProps<typeof Button>, "children" | "onClick"> {
  isRefreshing?: boolean;
  label?: string;
  hideLabelOnMobile?: boolean;
  onRefresh?: () => Promise<unknown> | void;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  successMessage?: string;
  maxAttempts?: number;
  windowMs?: number;
  cooldownSeconds?: number;
  storageKey?: string;
  /** Optional external cooldown seconds when rate-limiting is managed by parent */
  externalCooldownSeconds?: number;
}

export function ButtonRefresh({
  isRefreshing = false,
  label = "Segarkan",
  hideLabelOnMobile = false,
  onRefresh,
  onClick,
  successMessage = "Data berhasil diperbarui.",
  maxAttempts = 3,
  windowMs = 30_000,
  cooldownSeconds = 30,
  storageKey,
  externalCooldownSeconds,
  className,
  disabled,
  ...props
}: ButtonRefreshProps) {
  const {
    handleRefresh,
    isRefreshing: isRateLimitRefreshing,
    cooldownSeconds: internalCooldownSeconds,
  } = useRateLimitedRefresh({
    onRefresh: onRefresh ?? (() => {}),
    maxAttempts,
    windowMs,
    cooldownSeconds,
    storageKey,
    successMessage,
  });

  const activeCooldown = externalCooldownSeconds ?? internalCooldownSeconds;
  const loading = isRefreshing || isRateLimitRefreshing;
  const isLocked = activeCooldown > 0;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (onRefresh) {
      void handleRefresh();
    }
  };

  const displayLabel = isLocked ? `Tunggu ${activeCooldown} dtk` : label;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || loading || isLocked}
      onClick={handleClick}
      title={
        isLocked
          ? `Batas refresh tercapai. Harap tunggu ${activeCooldown} detik`
          : loading
          ? "Sedang menyegarkan data..."
          : "Segarkan data terbaru"
      }
      className={cn(
        "h-9 shrink-0 gap-1.5 px-3 rounded-lg border-slate-200/80 bg-white text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400 cursor-pointer transition-colors disabled:cursor-not-allowed",
        isLocked &&
          "border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400",
        className
      )}
      {...props}
    >
      <RotateCw
        className={cn(
          "h-3.5 w-3.5 shrink-0",
          loading
            ? "animate-spin text-blue-600 dark:text-blue-400"
            : isLocked
            ? "text-amber-500"
            : "text-slate-500"
        )}
      />
      {displayLabel && (
        <span
          className={
            hideLabelOnMobile && !isLocked ? "hidden sm:inline" : undefined
          }
        >
          {displayLabel}
        </span>
      )}
    </Button>
  );
}
