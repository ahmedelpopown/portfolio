"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { themes, type ThemeId } from "@/lib/content";

const STORAGE_KEY = "aa-theme";

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "ember",
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("ember");

  const applyTheme = useCallback((next: ThemeId, persist: boolean) => {
    const root = document.documentElement;
    // "ember" is the default palette and lives on :root, so it needs no attribute.
    if (next === "ember") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);

    const preset = themes.find((t) => t.id === next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && preset) meta.setAttribute("content", preset.pageBg);

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode: the theme just won't be remembered */
      }
    }
    setThemeState(next);
  }, []);

  // Restore the visitor's last choice on first load.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = null;
    }
    const preset = themes.find((t) => t.id === saved);
    if (preset && preset.id !== "ember") applyTheme(preset.id, false);
  }, [applyTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme: (next) => applyTheme(next, true) }),
    [theme, applyTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
