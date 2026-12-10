"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Navbar } from "./Navbar";
import { SpatialBackground } from "./SpatialBackground";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { useLanguage } from "./LanguageProvider";

interface ComingSoonGateProps {
  phase: "phase2" | "phase3";
  children: React.ReactNode;
}

export function ComingSoonGate({ phase, children }: ComingSoonGateProps) {
  const { t } = useLanguage();

  // Strictly lock document scrolling while this gated route is mounted
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyTouch = body.style.touchAction;

    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.touchAction = prevBodyTouch;
    };
  }, []);

  const badge =
    phase === "phase2" ? t.comingSoon.phase2Badge : t.comingSoon.phase3Badge;
  const note =
    phase === "phase2" ? t.comingSoon.phase2Note : t.comingSoon.phase3Note;

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-obsidian text-silkscreen">
      <SpatialBackground />

      {/* Unblurred top navigation so visitors can freely switch pages/languages */}
      <div className="relative z-50 shrink-0">
        <Navbar />
      </div>

      {/* Scroll-locked viewport containing blurred underlying page + blocking overlay */}
      <div className="relative flex-1 overflow-hidden overscroll-none">
        {/* Blurred, inert background preview of the real page */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-full w-full select-none overflow-hidden"
        >
          <div className="scale-[1.015] opacity-70 blur-[11px] saturate-[0.85]">
            {children}
          </div>
        </div>

        {/* Full-viewport blocking blur veil */}
        <div
          role="dialog"
          aria-modal="false"
          aria-label={`${badge} — ${t.comingSoon.title}`}
          className="absolute inset-0 z-30 flex items-center justify-center bg-obsidian/55 px-4 backdrop-blur-md sm:px-6"
        >
          <div className="w-full max-w-lg rounded-3xl border border-hairline bg-carbon/90 p-7 text-center shadow-2xl backdrop-blur-2xl sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-subtle/80 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-ash uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-copper animate-status-blink" />
              <span>{badge}</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.04em] text-silkscreen sm:text-5xl">
              {t.comingSoon.title}
            </h1>

            <p className="mt-2.5 font-mono text-sm tracking-[-0.01em] text-copper sm:text-base">
              {t.comingSoon.subtitle}
            </p>

            <p className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-ash sm:text-sm">
              {note}
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <Link
                href="/compiler"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-copper px-5 py-2.5 text-xs font-medium text-white transition-all hover:brightness-110 sm:w-auto sm:text-sm"
              >
                <span>{t.comingSoon.explorePhase1}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center rounded-full border border-hairline bg-subtle px-5 py-2.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper/45 hover:text-copper sm:w-auto sm:text-sm"
              >
                {t.comingSoon.backOverview}
              </Link>
            </div>

            <AcademicSupportNotice variant="compact" className="mt-6" />
          </div>
        </div>
      </div>
    </div>
  );
}
