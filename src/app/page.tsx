import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SpatialBackground } from "@/components/SpatialBackground";
import { BasaltiumShowcase } from "@/components/BasaltiumShowcase";
import { WatchFilmButton } from "@/components/WatchFilmButton";
import { ProductFilmSection } from "@/components/ProductFilmSection";
import { KeynoteHardwareStage } from "@/components/KeynoteHardwareStage";
import { BentoHardwareSculpture } from "@/components/BentoHardwareVisuals";
import { ScrollReveal } from "@/components/ScrollReveal";
import { PartnerSection } from "@/components/PartnerSection";
import { Footer } from "@/components/Footer";
import { APPLICATION_CASES, ECOSYSTEM_PILLARS } from "@/lib/data";
import { ensureStorageInitialized } from "@/lib/r2-storage";

const KEY_NUMBERS = [
  {
    value: "0 MB",
    label: "External RAM",
    detail: "Weights sit in on-chip logic, not off-die memory.",
  },
  {
    value: "< 1 ms",
    label: "Fixed latency",
    detail: "Same cycle count on every run, with no cache misses.",
  },
  {
    value: "0.8–2.5 W",
    label: "Passive thermal draw",
    detail: "Runs silently inside sealed enclosures without fans.",
  },
  {
    value: "100%",
    label: "Offline operation",
    detail: "No cloud link required at the sensor or actuator.",
  },
];

export default async function HomePage() {
  await ensureStorageInitialized({ timeoutMs: 2500 }).catch(() => undefined);

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* HERO — Quiet Editorial Opening */}
          <section className="hero-studio-glow relative pt-10 pb-14 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                {/* Left: Confident Unboxed Neo-Grotesk Typography */}
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                    Basaltium / BSL-01
                  </p>

                  <h1 className="mt-4 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-5 sm:text-5xl lg:text-[54px]">
                    Trained models, built directly into silicon.
                  </h1>

                  <p className="mt-5 max-w-lg text-[15px] leading-[1.65] text-ash sm:mt-6 sm:text-[17px]">
                    Most edge AI hardware spends over 80% of its power moving
                    weights back and forth from external RAM. Basaltium (
                    <span className="font-mono text-sm text-silkscreen">BSL-01</span>
                    ) removes that bus by baking quantized models into on-chip
                    logic, running in under a millisecond with passive cooling.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                    <Link
                      href="#contact"
                      className="inline-flex w-full items-center justify-center rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                    >
                      Partner With Us
                    </Link>
                    <WatchFilmButton />
                    <Link
                      href="/technical"
                      className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                    >
                      <span>Technical details</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>

                {/* Right: Sculpted 3D BSL-01 Studio Object */}
                <div className="lg:col-span-6">
                  <BasaltiumShowcase />
                </div>
              </div>

              {/* Hairline Editorial Metric Strip */}
              <ScrollReveal className="mt-14 border-y border-hairline sm:mt-20">
                <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-hairline">
                  {KEY_NUMBERS.map((item, idx) => (
                    <div
                      key={item.label}
                      className={`py-5 sm:px-6 sm:py-7 lg:first:pl-0 lg:last:pr-0 ${
                        idx % 2 === 0 ? "pr-4 sm:pl-0" : "border-l border-hairline pl-4 sm:pr-0 lg:pl-6"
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

          {/* DARK PRO STUDIO STAGE — Scroll-Choreographed 3D Hardware & Comparison */}
          <KeynoteHardwareStage />

          {/* PRODUCT FILM — Widescreen 16:9 YouTube Showcase */}
          <ScrollReveal>
            <ProductFilmSection />
          </ScrollReveal>

          {/* VERTICAL CAPABILITIES — Asymmetric Editorial Index (Not a Generic Bento Grid) */}
          <section
            id="basaltium"
            className="scroll-mt-20 bg-transparent py-16 sm:py-24 lg:py-32"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
                {/* Sticky Left Editorial Intro */}
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-28">
                    <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                      Vertical Engineering
                    </p>
                    <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[36px]">
                      Silicon, boards, and firmware built by one team.
                    </h2>
                    <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                      Shipping edge hardware usually stalls between separate chip,
                      PCB, and firmware vendors. Nodus Labs designs all five
                      layers together so prototypes move cleanly to production.
                    </p>

                    <div className="mt-6 sm:mt-7">
                      <Link
                        href="/technical#ecosystem"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-copper transition-opacity hover:opacity-80"
                      >
                        <span>Inspect CAD stackups and deliverables</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Right: Clean Hairline-Divided Numbered Index */}
                <div className="lg:col-span-8">
                  <div className="divide-y divide-hairline border-t border-b border-hairline">
                    {ECOSYSTEM_PILLARS.map((pillar, idx) => (
                      <ScrollReveal key={pillar.id} delayMs={idx * 45}>
                        <div className="grid grid-cols-1 items-center gap-5 py-6 sm:grid-cols-12 sm:gap-6 sm:py-8">
                          <div className="sm:col-span-8">
                            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-ash">
                              <span>{pillar.index}</span>
                              <span>/</span>
                              <span>{pillar.shortTitle}</span>
                              {pillar.id === "silicon" && (
                                <span className="text-copper">BSL-01</span>
                              )}
                            </div>
                            <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-silkscreen sm:mt-2.5 sm:text-xl">
                              {pillar.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-ash">
                              {pillar.executiveSummary}
                            </p>
                            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                              <span className="font-mono text-ash">
                                {pillar.specs[0]?.value}
                              </span>
                              <Link
                                href="/technical#ecosystem"
                                className="font-medium text-copper transition-opacity hover:opacity-80"
                              >
                                Technical specs →
                              </Link>
                            </div>
                          </div>

                          <div className="sm:col-span-4">
                            <div className="rounded-xl border border-hairline bg-subtle/60 p-2.5">
                              <BentoHardwareSculpture pillarId={pillar.id} />
                            </div>
                          </div>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Grounded Engineering Bridge Bar */}
                  <ScrollReveal className="mt-8">
                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-hairline bg-[#141416] p-5 text-[#F5F5F7] sm:flex-row sm:items-center sm:gap-6 sm:p-8">
                      <div className="max-w-md">
                        <p className="font-mono text-xs text-[#98989D]">
                          For Hardware and ML Engineers
                        </p>
                        <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-[#F5F5F7] sm:text-xl">
                          Inspect the BSL-01 datasheet, pinout, and compiler lab.
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#98989D]">
                          Explore interactive 3D layers, oscilloscope latency
                          traces, CAD schematics, and gate utilization estimates.
                        </p>
                      </div>
                      <div className="flex flex-col gap-2.5 sm:shrink-0">
                        <Link
                          href="/technical"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2997FF] px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                        >
                          <span>Open Technical Details</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                        <a
                          href="/datasheet/bsl-01.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-white/35 sm:w-auto"
                        >
                          <span>BSL-01 Datasheet (PDF) ↗</span>
                        </a>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </section>

          {/* REAL-WORLD APPLICATIONS — Clean 2x2 Hairline Grid */}
          <section
            id="applications"
            className="scroll-mt-20 border-t border-hairline bg-subtle/45 py-16 sm:py-24 lg:py-32"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <ScrollReveal className="max-w-2xl">
                <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                  Applications
                </p>
                <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[40px]">
                  Built for systems that run offline.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ash sm:text-base">
                  Basaltium (
                  <span className="font-mono text-sm text-silkscreen">BSL-01</span>
                  ) targets embedded products where latency, thermal envelope,
                  and reliability cannot depend on a remote server.
                </p>
              </ScrollReveal>

              <ScrollReveal className="mt-10 border-t border-hairline sm:mt-14">
                <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-2 md:divide-y-0">
                  {APPLICATION_CASES.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`flex flex-col justify-between py-7 sm:py-9 md:px-8 ${
                        idx % 2 === 0 ? "md:pl-0" : "md:border-l md:border-hairline md:pr-0"
                      } ${idx >= 2 ? "md:border-t md:border-hairline" : ""}`}
                    >
                      <div>
                        <span className="font-mono text-xs text-ash">
                          {item.category}
                        </span>
                        <h3 className="mt-2 font-display text-lg font-semibold tracking-[-0.02em] text-silkscreen sm:mt-2.5 sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-2 max-w-md text-sm leading-relaxed text-ash sm:mt-2.5">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-baseline gap-3 sm:mt-6">
                        <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-silkscreen">
                          {item.metric}
                        </span>
                        <span className="text-xs text-ash">
                          {item.metricLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* PARTNER & INVESTOR CONTACT */}
          <PartnerSection variant="executive" id="contact" />
        </main>

        <Footer />
      </div>
    </div>
  );
}
