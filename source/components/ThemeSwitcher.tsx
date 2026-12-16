"use client";

import type { CSSProperties } from "react";
import { themes } from "@/lib/content";
import { useTheme } from "./ThemeProvider";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="switcher" role="group" aria-label="Colour theme">
      {themes.map((preset) => (
        <button
          key={preset.id}
          type="button"
          data-theme-set={preset.id}
          onClick={() => setTheme(preset.id)}
          aria-label={`${preset.label} theme`}
          aria-pressed={theme === preset.id}
          title={preset.label}
          className={theme === preset.id ? "on" : undefined}
          style={{ "--sw": preset.swatch } as CSSProperties}
        />
      ))}
    </div>
  );
}
