"use client";

import React, { useEffect, useState } from "react";

type ThemeMode = "dark" | "light";

const THEME_EVENT = "nodus-theme-change";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);
    setMounted(true);

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<ThemeMode>;
      if (customEvent.detail === "light" || customEvent.detail === "dark") {
        setTheme(customEvent.detail);
      }
    };

    window.addEventListener(THEME_EVENT, handleSync);
    return () => window.removeEventListener(THEME_EVENT, handleSync);
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("nodus-theme", next);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    setTheme(next);
    window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: next }));
  };

  const activeTheme = mounted ? theme : "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        activeTheme === "dark"
          ? "Switch to light datasheet theme"
          : "Switch to dark obsidian theme"
      }
      title={activeTheme === "dark" ? "Light Mode" : "Dark Mode"}
      className="inline-flex items-center gap-2 border border-hairline bg-carbon px-2.5 py-2 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] text-silkscreen transition-colors hover:border-copper hover:text-copper"
    >
      {activeTheme === "dark" ? (
        <svg
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="text-copper shrink-0"
        >
          <circle cx="8" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M8 1.2V3M8 13V14.8M1.2 8H3M13 8H14.8M3.2 3.2L4.5 4.5M11.5 11.5L12.8 12.8M12.8 3.2L11.5 4.5M4.5 11.5L3.2 12.8"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="square"
          />
        </svg>
      ) : (
        <svg
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="text-copper shrink-0"
        >
          <path
            d="M13.2 9.9A5.4 5.4 0 0 1 6.1 2.8a5.6 5.6 0 1 0 7.1 7.1Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="miter"
          />
        </svg>
      )}
      {!compact && (
        <span className="uppercase">{activeTheme === "dark" ? "LIGHT" : "DARK"}</span>
      )}
    </button>
  );
}
