"use client";

import React, { useEffect, useRef, useState } from "react";
import { LOCALE_OPTIONS } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const current =
    LOCALE_OPTIONS.find((item) => item.code === locale) ?? LOCALE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.nav.languageLabel}: ${current.nativeName}`}
        className={`inline-flex items-center gap-1.5 rounded-full border border-hairline bg-carbon text-silkscreen transition-colors hover:border-copper/45 hover:bg-subtle ${
          compact ? "min-h-[36px] px-2.5 py-1.5 text-xs" : "px-3 py-1.5 text-xs"
        }`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-ash"
        >
          <circle
            cx="8"
            cy="8"
            r="6.25"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <ellipse
            cx="8"
            cy="8"
            rx="2.9"
            ry="6.25"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M2.2 6H13.8M2.2 10H13.8"
            stroke="currentColor"
            strokeWidth="1.15"
          />
        </svg>
        <span className="font-mono text-[11px] font-medium tracking-[0.04em]">
          {current.shortLabel}
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 text-ash transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path
            d="M2.25 3.75L5 6.5L7.75 3.75"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.nav.languageLabel}
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-hairline bg-carbon/96 p-1.5 shadow-xl backdrop-blur-xl"
        >
          <div className="px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
            {t.nav.languageLabel}
          </div>
          <div className="space-y-0.5">
            {LOCALE_OPTIONS.map((option) => {
              const active = option.code === locale;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLocale(option.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? "bg-copper/10 font-semibold text-copper"
                      : "text-silkscreen hover:bg-subtle"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-6 font-mono text-[10px] font-semibold tracking-[0.04em] text-ash">
                      {option.shortLabel}
                    </span>
                    <span>{option.nativeName}</span>
                  </span>
                  <span className="font-mono text-[10px] text-ash">
                    {active ? "✓" : option.region}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
