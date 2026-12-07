import { useState, useEffect, useRef, useCallback } from "react";
import {
  showSuccessToast,
  showWarningToast,
  showErrorToast,
  showInfoToast,
} from "@/components/ui/sweet-alert";

export interface UseRateLimitedRefreshOptions {
  /** Function to execute for refreshing data */
  onRefresh: () => Promise<unknown> | void;
  /** Maximum refresh attempts allowed in the sliding window before cooldown (default: 5) */
  maxAttempts?: number;
  /** Sliding window duration in milliseconds to count attempts (default: 30000 = 30s) */
  windowMs?: number;
  /** Penalty cooldown duration in seconds after reaching max attempts (default: 30) */
  cooldownSeconds?: number;
  /** Optional key for storing cooldown state in sessionStorage */
  storageKey?: string;
  /** Success message on successful refresh (default: "Data berhasil diperbarui") */
  successMessage?: string;
}

export interface UseRateLimitedRefreshReturn {
  handleRefresh: () => Promise<void>;
  isRefreshing: boolean;
  cooldownSeconds: number;
  lastUpdated: string | null;
  resetCooldown: () => void;
}

function getStoredCooldown(key?: string): { remaining: number; until: number | null } {
  if (!key || typeof window === "undefined") {
    return { remaining: 0, until: null };
  }
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const { cooldownUntil } = JSON.parse(saved);
      const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      if (remaining > 0) {
        return { remaining, until: cooldownUntil };
      }
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore JSON errors
  }
  return { remaining: 0, until: null };
}

export function useRateLimitedRefresh({
  onRefresh,
  maxAttempts = 5,
  windowMs = 30000,
  cooldownSeconds = 30,
  storageKey,
  successMessage = "Data berhasil diperbarui",
}: UseRateLimitedRefreshOptions): UseRateLimitedRefreshReturn {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Synchronize state when storageKey changes (React pattern: adjusting state during render)
  const [prevStorageKey, setPrevStorageKey] = useState(storageKey);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(() => {
    return getStoredCooldown(storageKey).until;
  });
  const [cooldownSecondsLeft, setCooldownSecondsLeft] = useState<number>(() => {
    return getStoredCooldown(storageKey).remaining;
  });

  // Safe ref storage: only accessed in event handlers and callbacks, never during render
  const clicksRef = useRef<{ key?: string; timestamps: number[] }>({ timestamps: [] });

  if (storageKey !== prevStorageKey) {
    setPrevStorageKey(storageKey);
    const stored = getStoredCooldown(storageKey);
    setCooldownUntil(stored.until);
    setCooldownSecondsLeft(stored.remaining);
  }

  // Countdown timer effect
  useEffect(() => {
    if (!cooldownUntil) return;

    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((cooldownUntil - Date.now()) / 1000)
      );

      setCooldownSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        setCooldownUntil(null);
        if (storageKey && typeof window !== "undefined") {
          try {
            sessionStorage.removeItem(storageKey);
          } catch {
            // ignore
          }
        }
        clicksRef.current = { key: storageKey, timestamps: [] };
        showInfoToast("Waktu tunggu selesai. Anda dapat menyegarkan data kembali.");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownUntil, storageKey]);

  const resetCooldown = useCallback(() => {
    setCooldownUntil(null);
    setCooldownSecondsLeft(0);
    clicksRef.current = { key: storageKey, timestamps: [] };
    if (storageKey && typeof window !== "undefined") {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  }, [storageKey]);

  const triggerCooldown = useCallback(
    (now: number) => {
      const until = now + cooldownSeconds * 1000;
      setCooldownUntil(until);
      setCooldownSecondsLeft(cooldownSeconds);
      clicksRef.current = { key: storageKey, timestamps: [] };

      if (storageKey && typeof window !== "undefined") {
        try {
          sessionStorage.setItem(storageKey, JSON.stringify({ cooldownUntil: until }));
        } catch {
          // ignore
        }
      }

      showWarningToast(
        `Batas refresh tercapai (${maxAttempts}/${maxAttempts}). Harap tunggu ${cooldownSeconds} detik sebelum mencoba lagi.`
      );
    },
    [cooldownSeconds, maxAttempts, storageKey]
  );

  const handleRefresh = useCallback(async () => {
    // 1. If currently in cooldown, block and warn
    if (cooldownSecondsLeft > 0) {
      showWarningToast(
        `Harap tunggu ${cooldownSecondsLeft} detik sebelum melakukan refresh kembali.`
      );
      return;
    }

    const now = Date.now();

    // Reset clicks for this storageKey if changed
    if (clicksRef.current.key !== storageKey) {
      clicksRef.current = { key: storageKey, timestamps: [] };
    }

    // 2. If already refreshing, detect spam clicking while in-flight
    if (isRefreshing) {
      clicksRef.current.timestamps = clicksRef.current.timestamps.filter(
        (t) => now - t < windowMs
      );
      clicksRef.current.timestamps.push(now);

      if (clicksRef.current.timestamps.length >= maxAttempts) {
        triggerCooldown(now);
      } else {
        showInfoToast("Data sedang diperbarui, mohon tunggu...");
      }
      return;
    }

    // 3. Filter valid clicks within sliding window
    clicksRef.current.timestamps = clicksRef.current.timestamps.filter(
      (t) => now - t < windowMs
    );
    const currentAttemptCount = clicksRef.current.timestamps.length + 1;

    // Check if this click reaches the max allowed attempts
    if (currentAttemptCount >= maxAttempts) {
      triggerCooldown(now);

      // Execute this 5th refresh so user gets their data, then cooldown is active
      setIsRefreshing(true);
      try {
        await onRefresh();
        const timeStr = new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        setLastUpdated(timeStr);
      } catch {
        showErrorToast("Gagal memperbarui data.");
      } finally {
        setIsRefreshing(false);
      }
      return;
    }

    // Normal allowed attempt (1 to maxAttempts - 1)
    clicksRef.current.timestamps.push(now);
    const remainingAttempts = maxAttempts - currentAttemptCount;

    setIsRefreshing(true);
    try {
      await onRefresh();
      const timeStr = new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setLastUpdated(timeStr);

      if (remainingAttempts === 1) {
        showWarningToast(
          "Data berhasil diperbarui. (Sisa 1x refresh sebelum jeda waktu tunggu)"
        );
      } else {
        showSuccessToast(successMessage);
      }
    } catch {
      showErrorToast("Gagal memperbarui data.");
    } finally {
      setIsRefreshing(false);
    }
  }, [
    cooldownSecondsLeft,
    isRefreshing,
    storageKey,
    windowMs,
    maxAttempts,
    triggerCooldown,
    onRefresh,
    successMessage,
  ]);

  return {
    handleRefresh,
    isRefreshing,
    cooldownSeconds: cooldownSecondsLeft,
    lastUpdated,
    resetCooldown,
  };
}
