"use client";

import React from "react";
import { useLanguage } from "./LanguageProvider";

function AcademicCapIcon({
  size = 14,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
      <path d="M22 10v6" />
    </svg>
  );
}

interface AcademicSupportNoticeProps {
  variant?: "topbar" | "inline" | "card" | "compact";
  className?: string;
}

export function AcademicSupportNotice({
  variant = "inline",
  className = "",
}: AcademicSupportNoticeProps) {
  const { t } = useLanguage();
  const a = t.academicSupport;

  if (variant === "topbar") {
    return (
      <div
        role="note"
        aria-label={a.badge}
        className={`border-b border-hairline/70 bg-subtle/80 ${className}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-center sm:px-8 lg:px-10">
          <AcademicCapIcon
            size={13}
            className="hidden shrink-0 text-copper sm:inline-block"
          />
          <p className="text-[11px] leading-snug text-ash sm:text-xs">
            <span className="mr-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-copper uppercase">
              {a.badge}
            </span>
            <span
              className="mr-1.5 hidden text-hairline sm:inline"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="text-silkscreen/85">{a.statement}</span>
          </p>
        </div>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        role="note"
        aria-label={a.badge}
        className={`rounded-2xl border border-hairline bg-subtle/55 px-4 py-3.5 sm:px-5 sm:py-4 ${className}`}
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-copper/25 bg-copper/10 text-copper">
            <AcademicCapIcon size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-copper uppercase">
                {a.badge}
              </span>
              <span className="text-hairline" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-[10px] text-ash">
                {a.shortInstitution}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-silkscreen/90 sm:text-[13px]">
              {a.statement}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        role="note"
        aria-label={a.badge}
        className={`border-t border-hairline/80 pt-4 text-center ${className}`}
      >
        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-copper uppercase">
          <AcademicCapIcon size={12} />
          <span>{a.badge}</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-ash sm:text-xs">
          {a.statement}
        </p>
      </div>
    );
  }

  return (
    <div
      role="note"
      aria-label={a.badge}
      className={`flex items-start gap-3 rounded-2xl border border-hairline bg-subtle/60 px-4 py-3 sm:items-center sm:px-5 sm:py-3.5 ${className}`}
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-copper/25 bg-copper/10 text-copper sm:mt-0">
        <AcademicCapIcon size={14} />
      </span>
      <p className="min-w-0 text-xs leading-relaxed text-silkscreen/90 sm:text-[13px]">
        <span className="mr-2 inline-block font-mono text-[10px] font-semibold tracking-[0.08em] text-copper uppercase">
          {a.badge}
        </span>
        <span>{a.statement}</span>
      </p>
    </div>
  );
}
