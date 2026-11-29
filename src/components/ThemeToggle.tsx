"use client";

import React, { useEffect, useRef, useState } from "react";

type ThemeMode = "dark" | "light";

const THEME_EVENT = "nodus-theme-change";

interface ViewTransitionLike {
  finished: Promise<void>;
}

type DocumentWithTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);
  const transitioningRef = useRef(false);

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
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

  const applyThemeImmediate = (next: ThemeMode) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("nodus-theme-v2", next);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    setTheme(next);
    window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: next }));
  };

  const toggleTheme = () => {
    if (transitioningRef.current) return;

    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    const direction: "to-dark" | "to-light" =
      next === "dark" ? "to-dark" : "to-light";

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const doc = document as DocumentWithTransition;

    if (prefersReduced || typeof doc.startViewTransition !== "function") {
      applyThemeImmediate(next);
      return;
    }

    transitioningRef.current = true;
    document.documentElement.dataset.themeTransition = direction;

    const transition = doc.startViewTransition(() => {
      applyThemeImmediate(next);
    });

    transition.finished
      .catch(() => {
        // Safe cleanup if transition is interrupted
      })
      .finally(() => {
        delete document.documentElement.dataset.themeTransition;
        transitioningRef.current = false;
      });
  };

  const activeTheme = mounted ? theme : "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        activeTheme === "dark"
          ? "Switch to light studio theme"
          : "Switch to dark pro theme"
      }
      title={activeTheme === "dark" ? "Light Mode" : "Dark Mode"}
      className="group inline-flex items-center gap-2 rounded-full border border-hairline bg-carbon px-2.5 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-ash/40 hover:bg-subtle"
    >
      <span className="relative flex h-3.5 w-3.5 items-center justify-center transition-transform duration-300 ease-out group-active:scale-90">
        {activeTheme === "dark" ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="text-copper shrink-0 transition-transform duration-500 ease-out group-hover:rotate-45"
          >
            <circle cx="8" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="text-ash shrink-0 transition-transform duration-500 ease-out group-hover:-rotate-12 group-hover:text-silkscreen"
          >
            <path
              d="M13.2 9.9A5.4 5.4 0 0 1 6.1 2.8a5.6 5.6 0 1 0 7.1 7.1Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      {!compact && (
        <span>{activeTheme === "dark" ? "Light" : "Dark"}</span>
      )}
    </button>
  );
}
