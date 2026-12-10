"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "./Navbar";
import { GitHubIcon } from "./BrandMark";
import { SpatialBackground } from "./SpatialBackground";
import { ScrollReveal } from "./ScrollReveal";
import { PartnerSection } from "./PartnerSection";
import { Footer } from "./Footer";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { useLanguage } from "./LanguageProvider";
import { NODUS_COMPILER_REPO_URL } from "@/lib/site";

export function HomeClient() {
  const { t } = useLanguage();
  const h = t.home;

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* HERO — 3-Phase Roadmap Opening spotlighting Phase 01 */}
          <section className="hero-studio-glow relative pt-10 pb-14 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-7">
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-hairline bg-subtle/80 px-3 py-1 font-mono text-[11px] text-ash">
                    <span className="h-1.5 w-1.5 rounded-full bg-litho animate-status-blink" />
                    <span className="font-semibold text-silkscreen">
                      {h.statusRibbonLabel}:
                    </span>
                    <span>{h.statusRibbonValue}</span>
                  </div>

                  <p className="mt-5 font-mono text-xs tracking-[0.08em] text-ash uppercase">
                    {h.eyebrow}
                  </p>

                  <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl lg:text-[54px]">
                    {h.heroTitle}
                  </h1>

                  <p className="mt-5 max-w-xl text-[15px] leading-[1.65] text-ash sm:mt-6 sm:text-[17px]">
                    {h.heroDescription}
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                    <Link
                      href="/compiler"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                    >
                      <span>{h.heroPrimaryCta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    <a
                      href={NODUS_COMPILER_REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-carbon px-5 py-3 text-sm font-medium text-silkscreen transition-colors hover:border-copper/50 hover:text-copper sm:w-auto"
                    >
                      <GitHubIcon size={16} />
                      <span>{h.heroGithubCta}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href="#roadmap"
                      className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                    >
                      <span>{h.heroSecondaryCta}</span>
                    </a>
                    <Link
                      href="/join"
                      className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                    >
                      <span>{h.heroJoinCta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>

                {/* Right: 3-Stage Architectural Stack Visual */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-hairline bg-[#0D0E12] p-5 text-[#F5F5F7] shadow-2xl sm:p-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3.5 font-mono text-[11px] text-[#98989D]">
                      <span>NODUS LABS · EXECUTION STACK</span>
                      <span className="text-[#32D74B]">01 ACTIVE</span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {h.phases.map((phase, idx) => (
                        <Link
                          key={phase.code}
                          href={phase.href}
                          className={`group relative block overflow-hidden rounded-2xl border p-4 transition-all ${
                            phase.isActive
                              ? "border-[#2997FF]/55 bg-[#131926] hover:border-[#2997FF]"
                              : "border-white/10 bg-white/[0.025] hover:border-white/25"
                          }`}
                        >
                          {/* Subtle frosted veil on Phase 2 & Phase 3 cards */}
                          {!phase.isActive && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-[#0D0E12]/35 backdrop-blur-[1.5px]"
                            />
                          )}

                          <div className="relative z-10 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.08em]">
                                <span
                                  className={
                                    phase.isActive
                                      ? "text-[#2997FF]"
                                      : "text-[#86868B]"
                                  }
                                >
                                  {phase.code}
                                </span>
                                <span className="text-white/20">·</span>
                                <span
                                  className={
                                    phase.isActive
                                      ? "text-[#32D74B]"
                                      : "text-[#C2B29F]"
                                  }
                                >
                                  {phase.status}
                                </span>
                              </div>
                              <div
                                className={`mt-1.5 font-display text-base font-semibold ${
                                  phase.isActive
                                    ? "text-white"
                                    : "text-white/80"
                                }`}
                              >
                                {phase.title}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                                phase.isActive
                                  ? "border-[#2997FF]/45 bg-[#2997FF]/15 text-[#7CC0FF]"
                                  : "border-white/12 bg-white/5 text-[#98989D]"
                              }`}
                            >
                              {idx === 0 ? "OPEN" : "COMING SOON"}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Academic Support Notice */}
              <ScrollReveal className="mt-10 sm:mt-14">
                <AcademicSupportNotice variant="inline" />
              </ScrollReveal>

              {/* Hairline Editorial Metric Strip */}
              <ScrollReveal className="mt-8 border-y border-hairline sm:mt-10">
                <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-hairline">
                  {h.metrics.map((item, idx) => (
                    <div
                      key={item.label}
                      className={`py-5 sm:px-6 sm:py-7 lg:first:pl-0 lg:last:pr-0 ${
                        idx % 2 === 0
                          ? "pr-4 sm:pl-0"
                          : "border-l border-hairline pl-4 sm:pr-0 lg:pl-6"
                      } ${idx >= 2 ? "border-t border-hairline lg:border-t-0" : ""}`}
                    >
                      <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-silkscreen sm:text-3xl">
                        {item.value}
                      </div>
                      <div className="mt-1.5 text-xs font-medium text-silkscreen sm:mt-2 sm:text-sm">
                        {item.label}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ash">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* 3-PHASE ROADMAP — Dark Studio Stage */}
          <section
            id="roadmap"
            className="scroll-mt-16 relative overflow-hidden bg-[#0A0A0B] py-16 text-[#F5F5F7] sm:py-24 lg:py-28"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <ScrollReveal className="max-w-2xl">
                <p className="font-mono text-xs tracking-[0.1em] text-[#98989D] uppercase">
                  {h.roadmapEyebrow}
                </p>
                <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] text-[#F5F5F7] sm:mt-4 sm:text-4xl lg:text-5xl">
                  {h.roadmapTitle}
                </h2>
                <p className="mt-4 text-sm leading-[1.65] text-[#98989D] sm:text-base">
                  {h.roadmapSubtitle}
                </p>
              </ScrollReveal>

              <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 lg:grid-cols-3 lg:gap-6">
                {h.phases.map((phase) => (
                  <ScrollReveal key={phase.code}>
                    <div
                      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-7 ${
                        phase.isActive
                          ? "border-[#2997FF]/55 bg-[#121620] shadow-[0_24px_60px_-30px_rgba(41,151,255,0.45)]"
                          : "border-white/10 bg-[#141416]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold tracking-[0.08em] text-[#98989D]">
                            {phase.code}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                              phase.isActive
                                ? "bg-[#32D74B]/15 text-[#32D74B]"
                                : "border border-white/12 bg-white/5 text-[#C2B29F]"
                            }`}
                          >
                            {phase.isActive && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#32D74B] animate-status-blink" />
                            )}
                            <span>{phase.status}</span>
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                          {phase.title}
                        </h3>

                        {/* Keep Phase 2 & Phase 3 details subtly frosted to reinforce Coming Soon */}
                        <div className="relative mt-3">
                          <p
                            className={`text-sm leading-relaxed text-[#98989D] ${
                              phase.isActive ? "" : "opacity-80"
                            }`}
                          >
                            {phase.summary}
                          </p>

                          <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-[#D2D2D7]">
                            {phase.highlights.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span
                                  className={`mt-1.5 h-1 w-1 shrink-0 rounded-full ${
                                    phase.isActive
                                      ? "bg-[#2997FF]"
                                      : "bg-[#6E6E73]"
                                  }`}
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-col gap-2.5 pt-2">
                        <Link
                          href={phase.href}
                          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium transition-all sm:text-sm ${
                            phase.isActive
                              ? "bg-[#2997FF] text-white hover:brightness-110"
                              : "border border-white/15 bg-white/5 text-[#F5F5F7] hover:border-white/35"
                          }`}
                        >
                          <span>{phase.cta}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                        {phase.isActive && (
                          <a
                            href={NODUS_COMPILER_REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-[#2997FF]/60 hover:text-white sm:text-sm"
                          >
                            <GitHubIcon size={15} />
                            <span>{h.heroGithubCta}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* WHY PHASE 01 FIRST — Clean Editorial Pillars */}
          <section
            id="vision"
            className="scroll-mt-20 py-16 sm:py-24 lg:py-32"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                      {h.visionEyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[36px]">
                      {h.visionTitle}
                    </h2>
                    <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                      {h.visionSubtitle}
                    </p>

                    <div className="mt-6 sm:mt-7">
                      <Link
                        href="/compiler"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-copper transition-opacity hover:opacity-80"
                      >
                        <span>{h.bridgePrimaryCta}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="divide-y divide-hairline border-y border-hairline">
                    {h.visionPillars.map((pillar, idx) => (
                      <ScrollReveal key={pillar.index} delayMs={idx * 45}>
                        <div className="py-6 sm:py-8">
                          <div className="flex items-center gap-2.5 font-mono text-xs text-ash">
                            <span>{pillar.index}</span>
                            <span>/</span>
                            <span className="text-copper">{pillar.tag}</span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-silkscreen sm:mt-2.5 sm:text-xl">
                            {pillar.title}
                          </h3>
                          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ash">
                            {pillar.description}
                          </p>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Engineering Bridge Card */}
                  <ScrollReveal className="mt-8">
                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-hairline bg-[#141416] p-5 text-[#F5F5F7] sm:flex-row sm:items-center sm:gap-6 sm:p-8">
                      <div className="max-w-md">
                        <p className="font-mono text-xs text-[#98989D]">
                          {h.bridgeEyebrow}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-[#F5F5F7] sm:text-xl">
                          {h.bridgeTitle}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#98989D]">
                          {h.bridgeDescription}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2.5 sm:shrink-0">
                        <Link
                          href="/compiler"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2997FF] px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                        >
                          <span>{h.bridgePrimaryCta}</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                        <Link
                          href="/join"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-white/35 sm:w-auto"
                        >
                          <span>{h.bridgeSecondaryCta} →</span>
                        </Link>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </section>

          {/* CONTACT SECTION */}
          <PartnerSection variant="executive" id="contact" />
        </main>

        <Footer />
      </div>
    </div>
  );
}
