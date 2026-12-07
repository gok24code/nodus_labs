import React from "react";
import type { Metadata } from "next";
import { ComingSoonGate } from "@/components/ComingSoonGate";
import { HeroChipVisualizer } from "@/components/HeroChipVisualizer";
import { MemoryWallSection } from "@/components/MemoryWallSection";

export const metadata: Metadata = {
  title: "Basaltium Technical Architecture (Phase 03 — Coming Soon)",
  description:
    "Basaltium (BSL-01) silicon architecture preview — currently gated behind Phase 03 Coming Soon while Nodus Labs completes Phase 01 and Phase 02.",
  alternates: {
    canonical: "/technical",
  },
};

const TARGET_TELEMETRY = [
  { label: "Stage", value: "Phase 03 Roadmap" },
  { label: "External Memory Goal", value: "Minimal / On-Die Focus" },
  { label: "Latency Goal", value: "Deterministic Sub-ms Target" },
  { label: "Cooling Goal", value: "Passive Low-Power Envelope" },
];

export default function TechnicalPage() {
  return (
    <ComingSoonGate phase="phase3">
      <div className="hero-studio-glow min-h-screen bg-obsidian pt-8 pb-16 text-silkscreen sm:pt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                Phase 03 Research Architecture / BSL-01
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] text-silkscreen sm:text-5xl">
                Basaltium BSL-01 architecture.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-ash">
                Long-term custom silicon research target built upon Nodus
                Quantizer &amp; Compiler (Phase 01) and FPGA hardware demos
                (Phase 02).
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 border-y border-hairline py-4 text-xs sm:grid-cols-4">
                {TARGET_TELEMETRY.map((item) => (
                  <div key={item.label}>
                    <span className="block font-mono text-[10px] text-ash">
                      {item.label}
                    </span>
                    <span className="mt-1 block font-mono font-medium text-silkscreen">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroChipVisualizer />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <MemoryWallSection />
        </div>
      </div>
    </ComingSoonGate>
  );
}
