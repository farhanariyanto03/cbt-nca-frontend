import { create } from "zustand";

export type Theme = "dark" | "light" | "system";
type ResolvedTheme = "dark" | "light";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme(): ResolvedTheme {
  if (typeof window !== "undefined" && window.matchMedia(COLOR_SCHEME_QUERY).matches) {
    return "dark";
  }
  return "light";
}

function applyThemeClass(theme: Theme) {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  const resolvedTheme = theme === "system" ? getSystemTheme() : theme;

  root.classList.remove("light", "dark");
  root.classList.add(resolvedTheme);
}

export const useThemeStore = create<ThemeState>((set) => {
  // Load initial theme from localStorage
  const getInitialTheme = (): Theme => {
    if (typeof window === "undefined") return "system";
    localStorage.removeItem("vite-ui-theme");
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || stored === "light" || stored === "system") {
      return stored as Theme;
    }
    return "system";
  };

  const initialTheme = getInitialTheme();
  // Apply theme initially
  applyThemeClass(initialTheme);

  // Sync when preferred color scheme changes in OS settings
  if (typeof window !== "undefined") {
    const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
    const handleChange = () => {
      const currentTheme = localStorage.getItem("theme") || "system";
      if (currentTheme === "system") {
        applyThemeClass("system");
      }
    };
    // Compatibility check for older browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }
  }

  return {
    theme: initialTheme,
    setTheme: (theme) => {
      try {
        localStorage.setItem("theme", theme);
      } catch {
        // Fallback for private tabs/security settings
      }
      applyThemeClass(theme);
      set({ theme });
    },
  };
});
