"use client";

import React from "react";
import { ComingSoonGate } from "./ComingSoonGate";
import { BasaltiumShowcase } from "./BasaltiumShowcase";

const TARGET_OVERVIEW = [
  {
    value: "Phase 03",
    label: "Long-Term Silicon Target",
    detail: "Follows Phase 01 open compiler and Phase 02 FPGA validation.",
  },
  {
    value: "On-Chip",
    label: "Reduced Memory Overhead",
    detail: "Research goal: minimize off-chip memory transfers for edge AI.",
  },
  {
    value: "Low-Power",
    label: "Passive Cooling Goal",
    detail: "Designed around tight thermal envelopes for embedded devices.",
  },
  {
    value: "Offline",
    label: "Edge-Native Execution",
    detail: "Local inference directly at the sensor without cloud dependency.",
  },
];

export function BasaltiumBlurredPreview() {
  return (
    <ComingSoonGate phase="phase3">
      <div className="hero-studio-glow min-h-screen bg-obsidian py-12 text-silkscreen sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                Phase 03 / Basaltium (BSL-01)
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:text-5xl">
                Trained models, built directly into silicon.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-ash">
                Basaltium is our Phase 03 custom Edge AI silicon architecture,
                co-designed directly from the quantization and FPGA foundations
                built in Phases 01 and 02.
              </p>
            </div>

            <div className="lg:col-span-6">
              <BasaltiumShowcase />
            </div>
          </div>

          <div className="mt-14 border-y border-hairline">
            <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-hairline">
              {TARGET_OVERVIEW.map((item, idx) => (
                <div
                  key={item.label}
                  className={`py-6 sm:px-6 lg:first:pl-0 lg:last:pr-0 ${
                    idx % 2 === 0
                      ? "pr-4 sm:pl-0"
                      : "border-l border-hairline pl-4 sm:pr-0 lg:pl-6"
                  } ${idx >= 2 ? "border-t border-hairline lg:border-t-0" : ""}`}
                >
                  <div className="font-display text-2xl font-semibold text-silkscreen">
                    {item.value}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-silkscreen">
                    {item.label}
                  </div>
                  <p className="mt-1 text-xs text-ash">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ComingSoonGate>
  );
}
