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
import {
  getCompilerPaperUrl,
  NODUS_COMPILER_LICENSE,
  NODUS_COMPILER_REPO_SLUG,
  NODUS_COMPILER_REPO_URL,
} from "@/lib/site";

function DocumentIcon({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </svg>
  );
}

const TERNARY_LATTICE: readonly (-1 | 0 | 1)[] = [
  1, 0, -1, 0, 1, 1, 0, -1, 0, 0, 1, -1,
  0, -1, 1, 0, 0, -1, 1, 0, -1, 0, 1, 0,
];

export function CompilerShowcase() {
  const { locale, t } = useLanguage();
  const c = t.compiler;
  const paperUrl = getCompilerPaperUrl(locale);

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* HERO — Phase 01 Open-Source Compiler & Quantizer Announcement */}
          <section className="hero-studio-glow relative pt-8 pb-14 sm:pt-16 sm:pb-24">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3.5 text-xs text-ash sm:mb-10 sm:pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/"
                    className="font-medium text-ash transition-colors hover:text-copper"
                  >
                    ← {t.nav.overview}
                  </Link>
                  <span className="text-hairline">/</span>
                  <span className="font-mono text-silkscreen">
                    {c.breadcrumbCurrent}
                  </span>
                </div>
                <a
                  href={NODUS_COMPILER_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-litho/30 bg-litho/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-litho transition-colors hover:border-litho/60 hover:bg-litho/15"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-litho animate-status-blink" />
                  <span>{c.statusPill}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                    {c.eyebrow}
                  </p>

                  <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl lg:text-[54px]">
                    {c.title}
                  </h1>

                  <p className="mt-5 max-w-2xl text-[15px] leading-[1.65] text-ash sm:mt-6 sm:text-[17px]">
                    {c.subtitle}
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                    <a
                      href={NODUS_COMPILER_REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                    >
                      <GitHubIcon size={16} />
                      <span>{c.githubCta}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a
                      href={paperUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-copper/45 bg-copper/10 px-5 py-3 text-sm font-medium text-silkscreen transition-colors hover:border-copper hover:bg-copper/15 hover:text-copper sm:w-auto"
                    >
                      <DocumentIcon size={16} className="text-copper" />
                      <span>{c.paperCta}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                    <Link
                      href="/join"
                      className="inline-flex w-full items-center justify-center rounded-full border border-hairline bg-carbon px-5 py-3 text-sm font-medium text-silkscreen transition-colors hover:border-copper/50 hover:text-copper sm:w-auto"
                    >
                      {c.primaryCta}
                    </Link>
                    <a
                      href="#compiler-contact"
                      className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                    >
                      <span>{c.secondaryCta}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>

                {/* Right: Precision Visual Card depicting 1.58-Bit Ternary PTQ -> .nodus -> Freestanding C99 */}
                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-hairline bg-[#0E1014] p-5 text-[#F5F5F7] shadow-xl sm:p-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#98989D] uppercase">
                        NODUS COMPILER · PTQ ENGINE
                      </span>
                      <span className="rounded-full bg-[#32D74B]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#32D74B]">
                        1.58-BIT TERNARY
                      </span>
                    </div>

                    {/* Visual bit-compression progression */}
                    <div className="mt-5 space-y-3">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-[#98989D]">FP32 / FP16 / BF16</span>
                          <span className="text-[#98989D]">.safetensors · .onnx</span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full w-full rounded-full bg-white/30" />
                        </div>
                      </div>

                      <div className="flex items-center justify-center font-mono text-[10px] tracking-[0.1em] text-[#2997FF] uppercase">
                        ↓ BLOCK FWHT + LLOYD-MAX + HESSIAN-GPTQ ↓
                      </div>

                      <div className="rounded-2xl border border-[#2997FF]/35 bg-[#2997FF]/[0.08] p-3.5">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="font-semibold text-white">
                            {"1.58-Bit Ternary {-1, 0, +1}"}
                          </span>
                          <span className="text-[#2997FF]">~16× FP32 · .nodus</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[8%] rounded-full bg-[#2997FF]" />
                          </div>
                          <span className="font-mono text-[10px] text-[#32D74B]">
                            0 MatMul Mults
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ternary weight lattice illustration */}
                    <div className="mt-4 rounded-2xl border border-white/10 bg-[#08090C] p-3.5">
                      <div className="grid grid-cols-12 gap-1">
                        {TERNARY_LATTICE.map((trit, idx) => (
                          <div
                            key={`trit-${idx}`}
                            className={`flex h-6 items-center justify-center rounded font-mono text-[10px] font-semibold ${
                              trit === 1
                                ? "border border-[#2997FF]/45 bg-[#2997FF]/18 text-[#7CC0FF]"
                                : trit === -1
                                  ? "border border-[#C9B49A]/40 bg-[#C9B49A]/15 text-[#E5D3BC]"
                                  : "border border-white/10 bg-white/[0.03] text-[#6E6E73]"
                            }`}
                          >
                            {trit === 1 ? "+1" : trit === -1 ? "-1" : "0"}
                          </div>
                        ))}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-[#86868B]">
                        <span>FREESTANDING C99 · ZERO LIBC</span>
                        <span className="text-[#32D74B]">0.0 IEEE-754 DIFF</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Academic Support Notice */}
              <AcademicSupportNotice variant="inline" className="mt-10 sm:mt-12" />

              {/* Clean Hairline Spec Strip */}
              <div className="mt-8 grid grid-cols-2 border-y border-hairline sm:mt-10 lg:grid-cols-4 lg:divide-x lg:divide-hairline">
                {c.specsStrip.map((item, idx) => (
                  <div
                    key={item.label}
                    className={`py-5 sm:px-6 sm:py-6 lg:first:pl-0 lg:last:pr-0 ${
                      idx % 2 === 0
                        ? "pr-4 sm:pl-0"
                        : "border-l border-hairline pl-4 sm:pr-0 lg:pl-6"
                    } ${idx >= 2 ? "border-t border-hairline lg:border-t-0" : ""}`}
                  >
                    <span className="block font-mono text-[11px] text-ash uppercase">
                      {item.label}
                    </span>
                    <span className="mt-1.5 block font-display text-lg font-semibold tracking-[-0.02em] text-silkscreen sm:text-xl">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CONCEPTUAL PIPELINE — Dark Studio Band */}
          <ScrollReveal>
            <section className="relative overflow-hidden bg-[#0A0A0B] py-16 text-[#F5F5F7] sm:py-24">
              <div className="mx-auto max-w-6xl px-4 sm:px-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div className="max-w-2xl">
                    <p className="font-mono text-xs tracking-[0.08em] text-[#98989D] uppercase">
                      {c.pipelineEyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#F5F5F7] sm:text-4xl">
                      {c.pipelineTitle}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#98989D] sm:text-base">
                      {c.pipelineSubtitle}
                    </p>
                  </div>
                  <span className="w-fit rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#C2B29F]">
                    {c.pipelineBadge}
                  </span>
                </div>

                <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {c.pipelineStages.map((stage, idx) => (
                    <div
                      key={stage.step}
                      className={`flex flex-col justify-between rounded-2xl border p-5 ${
                        idx === 1 || idx === 2
                          ? "border-[#2997FF]/45 bg-[#121620]"
                          : "border-white/10 bg-[#141416]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span
                            className={
                              idx === 1 || idx === 2
                                ? "text-[#2997FF]"
                                : "text-[#86868B]"
                            }
                          >
                            {stage.step}
                          </span>
                          {idx < c.pipelineStages.length - 1 && (
                            <span className="hidden text-white/25 lg:inline">
                              →
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-base font-semibold text-white">
                          {stage.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#98989D]">
                          {stage.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Verified Research Benchmarks Strip + Direct PDF Report CTA */}
                <div className="mt-10 rounded-3xl border border-white/10 bg-[#12141A] p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                      <p className="font-mono text-xs tracking-[0.08em] text-[#2997FF] uppercase">
                        {c.benchmarksEyebrow}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                        {c.benchmarksTitle}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#98989D] sm:text-sm">
                        {c.benchmarksSubtitle}
                      </p>
                    </div>
                    <a
                      href={paperUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#2997FF]/45 bg-[#2997FF]/15 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#2997FF] hover:bg-[#2997FF]/25 sm:text-sm"
                    >
                      <DocumentIcon size={15} className="text-[#7CC0FF]" />
                      <span>{c.paperCta}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {c.benchmarks.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-white sm:text-[26px]">
                          {item.metric}
                        </div>
                        <div className="mt-1.5 font-mono text-[11px] font-medium text-[#7CC0FF] uppercase">
                          {item.label}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#98989D]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* CORE DESIGN GOALS — 4 Pillars */}
          <ScrollReveal>
            <section className="border-t border-hairline py-16 sm:py-24">
              <div className="mx-auto max-w-6xl px-4 sm:px-8">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                    {c.pillarsEyebrow}
                  </p>
                  <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:text-[38px]">
                    {c.pillarsTitle}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-ash sm:text-base">
                    {c.pillarsSubtitle}
                  </p>
                </div>

                <div className="mt-10 border-t border-hairline sm:mt-14">
                  <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-y-0">
                    {c.pillars.map((pillar, idx) => (
                      <div
                        key={pillar.index}
                        className={`py-7 sm:py-9 md:px-8 ${
                          idx % 2 === 0
                            ? "md:pl-0"
                            : "md:border-l md:border-hairline md:pr-0"
                        } ${idx >= 2 ? "md:border-t md:border-hairline" : ""}`}
                      >
                        <div className="flex items-center gap-2.5 font-mono text-xs text-ash">
                          <span>{pillar.index}</span>
                          <span>/</span>
                          <span className="text-copper">{pillar.tag}</span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-semibold tracking-[-0.02em] text-silkscreen sm:text-xl">
                          {pillar.title}
                        </h3>
                        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ash">
                          {pillar.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* OPEN-SOURCE REPOSITORY — Live on GitHub under Apache 2.0 */}
          <ScrollReveal>
            <section className="border-t border-hairline bg-subtle/45 py-16 sm:py-24">
              <div className="mx-auto max-w-6xl px-4 sm:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                  <div className="lg:col-span-7">
                    <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                      {c.openSourceEyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:text-[36px]">
                      {c.openSourceTitle}
                    </h2>
                    <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                      {c.openSourceBody}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-silkscreen">
                      {c.openSourcePoints.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-copper" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="soft-card rounded-3xl p-6 sm:p-8">
                      <div className="flex items-center justify-between gap-2 border-b border-hairline pb-4">
                        <span className="font-mono text-xs text-ash">
                          {c.openSourceStatusLabel}
                        </span>
                        <span className="rounded-full bg-litho/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-litho">
                          {NODUS_COMPILER_LICENSE.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-4 font-display text-lg font-semibold text-silkscreen">
                        {c.openSourceStatusValue}
                      </p>

                      <a
                        href={NODUS_COMPILER_REPO_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-subtle/80 px-4 py-3 text-xs transition-colors hover:border-copper/50"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <GitHubIcon
                            size={18}
                            className="shrink-0 text-silkscreen"
                          />
                          <span className="truncate font-mono font-medium text-silkscreen">
                            {NODUS_COMPILER_REPO_SLUG}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-mono text-copper"
                        >
                          ↗
                        </span>
                      </a>

                      <a
                        href={paperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl border border-copper/35 bg-copper/[0.06] px-4 py-3 text-xs transition-colors hover:border-copper/70 hover:bg-copper/10"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <DocumentIcon
                            size={18}
                            className="shrink-0 text-copper"
                          />
                          <span className="truncate font-mono font-medium text-silkscreen">
                            {c.paperShortLabel}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-mono text-copper"
                        >
                          PDF ↗
                        </span>
                      </a>

                      <p className="mt-3 text-xs leading-relaxed text-ash sm:text-sm">
                        {c.openSourceNote}
                      </p>

                      <div className="mt-5 flex flex-col gap-2.5">
                        <a
                          href={NODUS_COMPILER_REPO_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper px-5 py-2.5 text-xs font-medium text-white transition-all hover:brightness-110"
                        >
                          <GitHubIcon size={15} />
                          <span>{c.githubCta}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                        <a
                          href={paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-copper/45 bg-copper/10 px-5 py-2.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
                        >
                          <DocumentIcon size={15} className="text-copper" />
                          <span>{c.paperCta}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                        <div className="flex flex-col gap-2.5 sm:flex-row">
                          <Link
                            href="/join"
                            className="inline-flex flex-1 items-center justify-center rounded-full border border-hairline bg-subtle px-5 py-2.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper/45 hover:text-copper"
                          >
                            {c.openSourceJoinCta}
                          </Link>
                          <a
                            href="#compiler-contact"
                            className="inline-flex flex-1 items-center justify-center rounded-full border border-hairline bg-subtle px-5 py-2.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper/45 hover:text-copper"
                          >
                            {c.openSourceContactCta}
                          </a>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-hairline pt-4">
                        <p className="font-mono text-[10px] tracking-[0.08em] text-ash uppercase">
                          {c.nextPhasesTitle}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <Link
                            href="/fpga"
                            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-subtle px-3 py-1 text-xs text-ash transition-colors hover:border-copper/40 hover:text-silkscreen"
                          >
                            <span>{c.nextPhase2Label}</span>
                            <span className="font-mono text-[10px] text-copper">
                              ({t.nav.soonTag})
                            </span>
                          </Link>
                          <Link
                            href="/basaltium"
                            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-subtle px-3 py-1 text-xs text-ash transition-colors hover:border-copper/40 hover:text-silkscreen"
                          >
                            <span>{c.nextPhase3Label}</span>
                            <span className="font-mono text-[10px] text-copper">
                              ({t.nav.soonTag})
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </ScrollReveal>

          <PartnerSection variant="executive" id="compiler-contact" />
        </main>

        <Footer />
      </div>
    </div>
  );
}
