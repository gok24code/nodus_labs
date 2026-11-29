import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SpatialBackground } from "@/components/SpatialBackground";
import { HeroChipVisualizer } from "@/components/HeroChipVisualizer";
import { SiliconCompilerLab } from "@/components/SiliconCompilerLab";
import { MemoryWallSection } from "@/components/MemoryWallSection";
import { EcosystemMatrix } from "@/components/EcosystemMatrix";
import { HardwareLineup } from "@/components/HardwareLineup";
import { PartnerSection } from "@/components/PartnerSection";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Technical Details | Basaltium (BSL-01)",
  description:
    "Technical documentation for Nodus Labs Basaltium (BSL-01): interactive 3D package view, NODUS-CC compiler estimator, pinout floorplan, Memory Wall oscilloscope traces, and CAD stackups.",
  alternates: {
    canonical: "/technical",
  },
  openGraph: {
    title: "Basaltium (BSL-01) Technical Architecture | Nodus Labs",
    description:
      "Inspect BSL-01 3D package layers, NODUS-CC compilation estimates, zero external VRAM architecture, and QFN-64 pinout specs.",
    url: "/technical",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Basaltium (BSL-01) Technical Architecture | Nodus Labs",
    description:
      "0 MB external VRAM, sub-millisecond fixed latency, and passive cooling under 2.5 W.",
  },
};

const TELEMETRY_ITEMS = [
  { label: "Die", value: "BSL-01, 18.4 mm²" },
  { label: "External VRAM", value: "0 MB" },
  { label: "Latency", value: "< 0.42 ms fixed" },
  { label: "Power", value: "0.8 to 2.5 W passive" },
  { label: "Ingress", value: "4-Lane LVDS, QSPI" },
];

export default function TechnicalPage() {
  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* 00 // TECHNICAL OVERVIEW & INTERACTIVE 3D BSL-01 STAGE */}
          <section className="hero-studio-glow relative pt-12 pb-20 sm:pt-16 sm:pb-24">
            <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
              <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4 text-xs text-ash">
                <div className="flex items-center gap-2">
                  <Link
                    href="/"
                    className="font-medium text-ash transition-colors hover:text-copper"
                  >
                    ← Overview
                  </Link>
                  <span className="text-hairline">/</span>
                  <span className="font-mono text-silkscreen">
                    Basaltium BSL-01 Documentation
                  </span>
                </div>
                <span className="font-mono text-ash">REV 1.0</span>
              </div>

              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                    FPGA Prototype Active / BSL-01
                  </p>

                  <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-silkscreen sm:text-5xl">
                    Basaltium BSL-01 architecture.
                  </h1>

                  <p className="mt-5 max-w-lg text-base leading-[1.65] text-ash sm:text-[17px]">
                    Inspect the weight-stationary silicon fabric from metal-layer
                    gates to the 6-layer ENIG carrier board. Rotate the 3D
                    package, separate its layers, trigger an inference pulse, or
                    estimate gate and power budgets in{" "}
                    <span className="font-mono text-sm text-silkscreen">
                      NODUS-CC
                    </span>
                    .
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a
                      href="#compiler-lab"
                      className="rounded-full bg-copper px-5 py-2.5 text-sm font-medium text-white transition-all hover:brightness-110"
                    >
                      Open compiler estimator
                    </a>
                    <a
                      href="#architecture"
                      className="rounded-full border border-hairline bg-carbon px-4 py-2.5 text-sm font-medium text-silkscreen transition-colors hover:border-copper/60 hover:text-copper"
                    >
                      Memory Wall
                    </a>
                    <a
                      href="#hardware"
                      className="rounded-full border border-hairline bg-carbon px-4 py-2.5 text-sm font-medium text-silkscreen transition-colors hover:border-copper/60 hover:text-copper"
                    >
                      Datasheet
                    </a>
                  </div>

                  {/* Clean Hairline Spec Strip */}
                  <div className="mt-10 grid grid-cols-3 divide-x divide-hairline border-y border-hairline py-4">
                    <div className="pr-4">
                      <span className="block font-mono text-[11px] text-ash">
                        Ext VRAM
                      </span>
                      <span className="mt-1 block font-display text-lg font-semibold text-litho">
                        0 MB
                      </span>
                    </div>
                    <div className="px-4">
                      <span className="block font-mono text-[11px] text-ash">
                        Latency
                      </span>
                      <span className="mt-1 block font-display text-lg font-semibold text-copper">
                        &lt; 1 ms
                      </span>
                    </div>
                    <div className="pl-4">
                      <span className="block font-mono text-[11px] text-ash">
                        Package
                      </span>
                      <span className="mt-1 block font-display text-lg font-semibold text-silkscreen">
                        QFN-64
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <HeroChipVisualizer />
                </div>
              </div>

              {/* Clean Hairline Telemetry Bar */}
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-4 text-xs">
                {TELEMETRY_ITEMS.map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="text-ash">{item.label}</span>
                    <span className="font-mono font-medium text-silkscreen">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* INTERACTIVE NODUS-CC MODEL-TO-SILICON ESTIMATOR */}
          <SiliconCompilerLab />

          {/* 01 // ARCHITECTURE — THE MEMORY WALL COMPARISON */}
          <ScrollReveal>
            <MemoryWallSection />
          </ScrollReveal>

          {/* 02 // VERTICAL STACK — T-SHAPED ECOSYSTEM MATRIX */}
          <ScrollReveal>
            <EcosystemMatrix />
          </ScrollReveal>

          {/* 03 // HARDWARE LINEUP — BASALTIUM BSL-01 DATASHEET */}
          <ScrollReveal>
            <HardwareLineup />
          </ScrollReveal>

          {/* 04 // DIRECT TECHNICAL BRIEF */}
          <PartnerSection variant="technical" id="initiate" />
        </main>

        <Footer />
      </div>
    </div>
  );
}
