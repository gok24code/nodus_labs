"use client";

import React, { useState } from "react";
import { HARDWARE_LINEUP, type HardwareItem } from "@/lib/data";
import { CornerMarkers } from "./BrandMark";
import { HardwareFootprintGlyph } from "./CadVisuals";
import { SpecDrawer } from "./SpecDrawer";

export function HardwareLineup() {
  const [selectedItem, setSelectedItem] = useState<HardwareItem | null>(null);
  const flagship = HARDWARE_LINEUP[0];

  return (
    <section
      id="hardware"
      className="scroll-mt-16 border-t border-hairline/75 bg-obsidian/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.16em] text-copper uppercase">
              03 // HARDWARE LINEUP
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-silkscreen sm:text-4xl">
              Flagship Hardwired Silicon.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
              Application-specific inference silicon engineered from the metal layer up
              to execute quantized edge models with zero external VRAM.
            </p>
          </div>
          <div className="font-mono text-[11px] tracking-[0.1em] text-ash">
            FLAGSHIP SILICON {"//"} <span className="text-silkscreen">01 ACTIVE DIE</span>
          </div>
        </div>

        {/* Flagship Single-Unit Datasheet Module */}
        <div className="relative mt-10 border border-hairline bg-carbon">
          <CornerMarkers />

          {/* Top Datasheet Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-obsidian/85 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.12em]">
              <span className="text-silkscreen font-semibold">
                {flagship.partNumber}
              </span>
              <span className="text-ash/60">{"//"}</span>
              <span className="text-ash">{flagship.revision}</span>
            </div>
            <span className="border border-copper/50 bg-copper/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-copper">
              {flagship.status}
            </span>
          </div>

          {/* 2-Column Flagship Datasheet Body */}
          <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Identity, Mechanical Footprint & Core Metrics */}
            <div className="p-5 sm:p-7 lg:col-span-7">
              <div className="flex items-start gap-4">
                <HardwareFootprintGlyph id={flagship.id} />
                <div>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-copper uppercase">
                    {flagship.category}
                  </span>
                  <h3 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em] text-silkscreen sm:text-4xl">
                    {flagship.name}
                  </h3>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ash sm:text-[15px]">
                {flagship.description}
              </p>

              {/* 4-Cell Inline Spec Matrix */}
              <div className="mt-6 grid grid-cols-2 border border-hairline bg-obsidian sm:grid-cols-4">
                <div className="border-r border-b border-hairline p-3.5 sm:border-b-0">
                  <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                    {flagship.keyMetricLabel}
                  </span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-litho">
                    {flagship.keyMetricValue}
                  </span>
                </div>
                <div className="border-b border-hairline p-3.5 sm:border-r sm:border-b-0">
                  <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                    LATENCY
                  </span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-copper">
                    &lt; 1.0 MS
                  </span>
                </div>
                <div className="border-r border-hairline p-3.5">
                  <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                    POWER BUDGET
                  </span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                    0.8–2.5W
                  </span>
                </div>
                <div className="p-3.5">
                  <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                    PACKAGE
                  </span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                    QFN-64 9×9
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Key Parameters Preview + Spec Drawer CTA */}
            <div className="flex flex-col justify-between bg-obsidian/55 p-5 sm:p-7 lg:col-span-5">
              <div>
                <h4 className="font-mono text-[10px] font-semibold tracking-[0.14em] text-ash uppercase">
                  ELECTRICAL &amp; ARCHITECTURAL SNAPSHOT
                </h4>
                <dl className="mt-3.5 divide-y divide-hairline border border-hairline bg-obsidian">
                  {flagship.parameters.slice(0, 4).map((param) => (
                    <div
                      key={param.label}
                      className="flex flex-col gap-0.5 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <dt className="font-mono text-[10px] tracking-[0.08em] text-ash">
                        {param.label}
                      </dt>
                      <dd className="font-mono text-[11px] font-medium text-silkscreen sm:text-right">
                        {param.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-mono text-[10px] tracking-[0.08em] text-ash">
                  PINOUT &amp; FULL PARAMETERS
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedItem(flagship)}
                  className="border border-copper bg-copper px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-white transition-all hover:brightness-110"
                >
                  VIEW SPECS -&gt;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Spec Side Drawer */}
      <SpecDrawer item={selectedItem} onClose={() => setSelectedItem(null)} />
    </section>
  );
}
