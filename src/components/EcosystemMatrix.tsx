"use client";

import React, { useState } from "react";
import { ECOSYSTEM_PILLARS } from "@/lib/data";
import { CornerMarkers } from "./BrandMark";
import { PillarCadSchematic } from "./CadVisuals";

export function EcosystemMatrix() {
  const [activeId, setActiveId] = useState<string>("silicon");
  const activePillar =
    ECOSYSTEM_PILLARS.find((p) => p.id === activeId) ?? ECOSYSTEM_PILLARS[2];

  return (
    <section
      id="ecosystem"
      className="scroll-mt-16 border-t border-hairline/75 bg-obsidian/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.16em] text-copper uppercase">
            02 // VERTICAL STACK
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-silkscreen sm:text-4xl">
            T-Shaped Hardware Co-Design.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
            Vertically anchored in bare-metal Embedded Systems &amp; Hardwired Silicon,
            expanding horizontally across five integrated engineering pillars. Select a
            module to inspect its CAD cross-section, deliverables, and stack coupling.
          </p>
        </div>

        {/* T-Shaped Architecture Container */}
        <div className="relative mt-10 border border-hairline bg-carbon">
          <CornerMarkers />

          {/* Horizontal Bar: 5 Integrated Pillars */}
          <div
            role="tablist"
            aria-label="Nodus Labs five hardware capabilities"
            className="grid grid-cols-1 border-b border-hairline sm:grid-cols-2 lg:grid-cols-5"
          >
            {ECOSYSTEM_PILLARS.map((pillar, idx) => {
              const isActive = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(pillar.id)}
                  className={`group relative flex flex-col justify-between p-4 text-left transition-colors sm:p-5 ${
                    idx > 0 ? "border-t border-hairline sm:border-t-0" : ""
                  } ${idx % 2 === 1 ? "sm:border-l" : ""} ${
                    idx >= 2 ? "sm:border-t lg:border-t-0" : ""
                  } ${idx > 0 ? "lg:border-l lg:border-hairline" : ""} ${
                    isActive
                      ? "bg-obsidian text-silkscreen"
                      : "bg-carbon text-ash hover:bg-obsidian/60 hover:text-silkscreen"
                  }`}
                >
                  {/* Top Active Trace Bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[2px] transition-colors ${
                      isActive ? "bg-copper" : "bg-transparent group-hover:bg-hairline"
                    }`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold tracking-[0.12em] ${
                        isActive ? "text-copper" : "text-ash/70"
                      }`}
                    >
                      {pillar.index} /
                    </span>
                    <span
                      className={`font-mono text-[10px] tracking-[0.08em] ${
                        isActive ? "text-litho" : "text-ash/50"
                      }`}
                    >
                      {isActive ? "ACTIVE" : pillar.code.replace("NL-ENG-", "")}
                    </span>
                  </div>

                  <div className="mt-3 font-mono text-xs font-semibold tracking-[0.08em] text-silkscreen">
                    {pillar.shortTitle}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ash">
                    {pillar.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Vertical Anchor Bridge Bar (Visual T-Junction) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-obsidian/90 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-ash">
              <span className="inline-block h-2 w-2 bg-copper" />
              <span className="text-silkscreen font-medium">VERTICAL ANCHOR</span>
              <span className="text-ash/60">{"//"}</span>
              <span>BARE-METAL EMBEDDED SYSTEMS &amp; HARDWIRED SILICON</span>
            </div>
            <span className="font-mono text-[10px] tracking-[0.1em] text-litho">
              BUS LINK: {activePillar.code} &lt;-&gt; KLAST CORE
            </span>
          </div>

          {/* Inline Detail Datasheet Panel with Bespoke CAD Schematic */}
          <div
            role="tabpanel"
            aria-label={activePillar.title}
            className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0"
          >
            {/* Left Detail + Bespoke CAD Drawing */}
            <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.1em]">
                  <span className="border border-copper/40 bg-copper/10 px-2 py-0.5 text-copper">
                    {activePillar.index} {"//"} {activePillar.shortTitle}
                  </span>
                  <span className="text-ash">{activePillar.code}</span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] text-silkscreen">
                  {activePillar.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-ash">
                  {activePillar.summary}
                </p>
              </div>

              {/* Bespoke Pillar CAD Blueprint */}
              <div className="mt-5 border border-hairline bg-[var(--cad-surface)] p-3">
                <PillarCadSchematic pillarId={activePillar.id} />
              </div>

              {/* Co-Design Advantage Box */}
              <div className="mt-4 border border-hairline bg-obsidian p-4">
                <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-litho uppercase">
                  <span className="inline-block h-1.5 w-1.5 bg-litho" />
                  FULL-STACK CO-DESIGN ADVANTAGE
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-silkscreen/90 sm:text-sm">
                  {activePillar.coDesignLink}
                </p>
              </div>
            </div>

            {/* Right Deliverables + Specs Column */}
            <div className="flex flex-col justify-between bg-obsidian/45 p-5 sm:p-7 lg:col-span-5">
              <div>
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.12em] text-ash uppercase">
                  TECHNICAL DELIVERABLES
                </h4>
                <ul className="mt-4 space-y-3">
                  {activePillar.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-silkscreen/90 sm:text-[13px]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 bg-copper"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2x2 Engineering Spec Grid */}
              <div className="mt-6 grid grid-cols-2 border border-hairline bg-carbon">
                {activePillar.specs.map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`p-3.5 ${idx % 2 === 1 ? "border-l border-hairline" : ""} ${
                      idx >= 2 ? "border-t border-hairline" : ""
                    }`}
                  >
                    <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                      {spec.label}
                    </span>
                    <span className="mt-1 block font-mono text-[11px] font-semibold text-silkscreen">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
