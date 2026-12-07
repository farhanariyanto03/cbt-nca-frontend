import { useState, useEffect, useCallback, useRef } from "react";

export interface ExamRoomSecurityOptions {
  isActive?: boolean;
  maxViolations?: number;
  onViolation?: (type: "TAB_SWITCH" | "FULLSCREEN_EXIT", count: number) => void;
  onMaxViolationsExceeded?: () => void;
}

export interface ExamRoomSecurityReturn {
  isFullscreen: boolean;
  isWindowFocused: boolean;
  violationCount: number;
  maxViolations: number;
  isLimitReached: boolean;
  showViolationAlert: boolean;
  violationReason: string;
  showFullscreenPrompt: boolean;
  isScreenshotAttempted: boolean;
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
  dismissViolationAlert: () => void;
  recheckFullscreen: () => boolean;
}

interface VendorFullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
  mozCancelFullScreen?: () => Promise<void>;
  msExitFullscreen?: () => Promise<void>;
}

interface VendorFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void>;
  mozRequestFullScreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}

/**
 * Custom hook untuk mengamankan ruang ujian siswa (Frontend Enforcement):
 * - Wajib Fullscreen (Prompt jika belum atau keluar fullscreen)
 * - Deteksi Pindah Tab & Aplikasi (visibilitychange & blur)
 * - Auto-Blur saat jendela kehilangan fokus (Anti-Screenshot / Snipping Tool)
 * - Pencegahan PrintScreen & pembersihan clipboard
 * - Pemblokiran DevTools (F12, Ctrl+Shift+I, dll.), Ctrl+U, Ctrl+P, Ctrl+S
 * - Penonaktifan Klik Kanan (Context Menu) & Anti-Copy
 */
export function useExamRoomSecurity({
  isActive = true,
  maxViolations = 3,
  onViolation,
  onMaxViolationsExceeded,
}: ExamRoomSecurityOptions = {}): ExamRoomSecurityReturn {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    const doc = document as VendorFullscreenDocument;
    return Boolean(
      doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
    );
  });

  const [isWindowFocused, setIsWindowFocused] = useState<boolean>(true);
  const [violationCount, setViolationCount] = useState<number>(0);
  const [showViolationAlert, setShowViolationAlert] = useState<boolean>(false);
  const [violationReason, setViolationReason] = useState<string>("");
  const [showFullscreenPrompt, setShowFullscreenPrompt] = useState<boolean>(
    () => !isFullscreen
  );
  const [isScreenshotAttempted, setIsScreenshotAttempted] =
    useState<boolean>(false);

  // Ref penampung status agar event listener selalu mendapatkan nilai terkini tanpa stale closure
  const isActiveRef = useRef(isActive);
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  const maxViolationsRef = useRef(maxViolations);
  useEffect(() => {
    maxViolationsRef.current = maxViolations;
  }, [maxViolations]);

  const onMaxViolationsExceededRef = useRef(onMaxViolationsExceeded);
  useEffect(() => {
    onMaxViolationsExceededRef.current = onMaxViolationsExceeded;
  }, [onMaxViolationsExceeded]);

  const isWindowFocusedRef = useRef(isWindowFocused);
  useEffect(() => {
    isWindowFocusedRef.current = isWindowFocused;
  }, [isWindowFocused]);

  const violationCountRef = useRef(violationCount);
  useEffect(() => {
    violationCountRef.current = violationCount;
  }, [violationCount]);

  const onViolationRef = useRef(onViolation);
  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  // Penanda fokus di dalam TinyMCE editor (iframe)
  const isEditorFocusedRef = useRef(false);
  // Penanda kejadian berpindah tab saat sedang di luar fokus
  const hasPendingTabViolationRef = useRef(false);
  // Penanda transisi fullscreen agar tidak terdeteksi sebagai perpindahan tab
  const isTransitioningFullscreenRef = useRef(false);

  const checkFullscreen = useCallback((): boolean => {
    if (typeof document === "undefined") return false;
    const doc = document as VendorFullscreenDocument;
    return Boolean(
      doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
    );
  }, []);

  const enterFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      isTransitioningFullscreenRef.current = true;
      const el = document.documentElement as VendorFullscreenElement;
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else if (el.mozRequestFullScreen) {
        await el.mozRequestFullScreen();
      } else if (el.msRequestFullscreen) {
        await el.msRequestFullscreen();
      }
      setIsFullscreen(true);
      setShowFullscreenPrompt(false);
    } catch (err) {
      console.warn("Fullscreen request error:", err);
    } finally {
      setTimeout(() => {
        isTransitioningFullscreenRef.current = false;
      }, 500);
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      const doc = document as VendorFullscreenDocument;
      if (
        doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.mozFullScreenElement ||
        doc.msFullscreenElement
      ) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.mozCancelFullScreen) {
          await doc.mozCancelFullScreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
      }
      setIsFullscreen(false);
    } catch (err) {
      console.warn("Exit fullscreen error:", err);
    }
  }, []);

  const recordViolation = useCallback(
    (type: "TAB_SWITCH" | "FULLSCREEN_EXIT", reason: string) => {
      if (!isActiveRef.current) return;
      const newCount = violationCountRef.current + 1;
      setViolationCount(newCount);
      setViolationReason(reason);

      if (onViolationRef.current) {
        onViolationRef.current(type, newCount);
      }

      // Jika pelanggaran melampaui batas maksimal (sudah 3 kali dan melanggar lagi = ke-4) -> Langsung Auto Submit
      if (newCount > maxViolationsRef.current) {
        setShowViolationAlert(false);
        if (onMaxViolationsExceededRef.current) {
          onMaxViolationsExceededRef.current();
        }
        return;
      }

      setShowViolationAlert(true);
    },
    []
  );

  const dismissViolationAlert = useCallback(() => {
    setShowViolationAlert(false);
  }, []);

  // 1. Monitor Fullscreen Changes
  useEffect(() => {
    if (!isActive) {
      setShowFullscreenPrompt(false);
      return;
    }

    const handleFullscreenChange = () => {
      const fsActive = checkFullscreen();
      setIsFullscreen(fsActive);

      if (!fsActive && isActiveRef.current) {
        setShowFullscreenPrompt(true);
        recordViolation(
          "FULLSCREEN_EXIT",
          "Anda keluar dari mode layar penuh (Fullscreen)."
        );
      } else if (fsActive) {
        setShowFullscreenPrompt(false);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, [isActive, checkFullscreen, recordViolation]);

  // 2. Monitor Visibility Change & Window Blur/Focus
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (!isActiveRef.current) return;

      if (document.visibilityState === "hidden") {
        setIsWindowFocused(false);
        hasPendingTabViolationRef.current = true;
      } else if (document.visibilityState === "visible") {
        setIsWindowFocused(true);
        if (hasPendingTabViolationRef.current) {
          hasPendingTabViolationRef.current = false;
          recordViolation(
            "TAB_SWITCH",
            "Anda terdeteksi berpindah ke tab lain atau meminimalkan browser."
          );
        }
      }
    };

    const handleWindowBlur = () => {
      if (!isActiveRef.current || isTransitioningFullscreenRef.current) return;

      // Beri jeda 60ms agar browser selesai memindahkan fokus ke iframe TinyMCE jika siswa mengklik editor
      setTimeout(() => {
        if (!isActiveRef.current) return;

        const activeEl = document.activeElement;
        const tagName = activeEl?.tagName?.toLowerCase();
        const isEditorElement =
          isEditorFocusedRef.current ||
          tagName === "iframe" ||
          Boolean(activeEl?.closest?.(".tox")) ||
          Boolean(activeEl?.closest?.(".tox-tinymce"));

        // Jika fokus berpindah ke dalam editor TinyMCE atau dokumen masih berfokus, jangan anggap blur ke luar
        if (
          isEditorElement ||
          (typeof document.hasFocus === "function" && document.hasFocus())
        ) {
          setIsWindowFocused(true);
          return;
        }

        setIsWindowFocused(false);
      }, 60);
    };

    const handleWindowFocus = () => {
      if (!isActiveRef.current) return;
      setIsWindowFocused(true);
    };

    const handleTinyMceFocus = () => {
      isEditorFocusedRef.current = true;
      setIsWindowFocused(true);
    };

    const handleTinyMceBlur = () => {
      isEditorFocusedRef.current = false;
      setTimeout(() => {
        if (!isActiveRef.current) return;
        if (typeof document.hasFocus === "function" && !document.hasFocus()) {
          setIsWindowFocused(false);
        }
      }, 60);
    };

    // Heartbeat check untuk mendeteksi kehilangan fokus sistem (misal Snipping Tool Win+Shift+S atau Alt-Tab)
    const focusCheckInterval = setInterval(() => {
      if (!isActiveRef.current) return;

      if (typeof document.hasFocus === "function") {
        const hasFocus = document.hasFocus();
        if (!hasFocus && isWindowFocusedRef.current) {
          setIsWindowFocused(false);
        } else if (
          hasFocus &&
          !isWindowFocusedRef.current &&
          !hasPendingTabViolationRef.current
        ) {
          setIsWindowFocused(true);
        }
      }
    }, 300);

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("tinymce:focus", handleTinyMceFocus);
    window.addEventListener("tinymce:blur", handleTinyMceBlur);

    return () => {
      clearInterval(focusCheckInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("tinymce:focus", handleTinyMceFocus);
      window.removeEventListener("tinymce:blur", handleTinyMceBlur);
    };
  }, [isActive, recordViolation]);

  // 3. Monitor Keyboard Shortcut, DevTools, & PrintScreen
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActiveRef.current) return;

      // Deteksi PrintScreen
      if (e.key === "PrintScreen" || e.code === "PrintScreen") {
        e.preventDefault();
        setIsScreenshotAttempted(true);
        setTimeout(() => {
          setIsScreenshotAttempted(false);
        }, 3000);
        return;
      }

      // Blokir F12 (DevTools)
      if (e.key === "F12" || e.code === "F12") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const keyLower = e.key.toLowerCase();

      // Blokir Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (DevTools)
      if (
        isCtrlOrMeta &&
        e.shiftKey &&
        ["i", "j", "c"].includes(keyLower)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Blokir Ctrl+U (View Source), Ctrl+S (Save), Ctrl+P (Print)
      if (isCtrlOrMeta && ["u", "s", "p"].includes(keyLower)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [isActive]);

  // 4. Disable Context Menu (Right Click) & Text Selection / Copy Cut
  useEffect(() => {
    if (!isActive) return;

    const handleContextMenu = (e: MouseEvent) => {
      if (!isActiveRef.current) return;
      e.preventDefault();
    };

    const handleCopy = (e: ClipboardEvent) => {
      if (!isActiveRef.current) return;
      // Jangan izinkan copy soal
      e.preventDefault();
    };

    const handleCut = (e: ClipboardEvent) => {
      if (!isActiveRef.current) return;
      e.preventDefault();
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCut);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCut);
    };
  }, [isActive]);

  // 5. Clean exit fullscreen saat ujian selesai atau unmount
  useEffect(() => {
    return () => {
      // Keluar dari fullscreen jika masih aktif saat meninggalkan halaman
      const doc = document as VendorFullscreenDocument;
      const isFs = Boolean(
        doc.fullscreenElement ||
          doc.webkitFullscreenElement ||
          doc.mozFullScreenElement ||
          doc.msFullscreenElement
      );
      if (isFs && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  return {
    isFullscreen,
    isWindowFocused,
    violationCount,
    maxViolations,
    isLimitReached: violationCount >= maxViolations,
    showViolationAlert,
    violationReason,
    showFullscreenPrompt,
    isScreenshotAttempted,
    enterFullscreen,
    exitFullscreen,
    dismissViolationAlert,
    recheckFullscreen: checkFullscreen,
  };
}
