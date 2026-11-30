"use client";

import React, { useState } from "react";
import { ECOSYSTEM_PILLARS } from "@/lib/data";
import { PillarCadSchematic } from "./CadVisuals";

export function EcosystemMatrix() {
  const [activeId, setActiveId] = useState<string>("silicon");
  const activePillar =
    ECOSYSTEM_PILLARS.find((p) => p.id === activeId) ?? ECOSYSTEM_PILLARS[2];

  return (
    <section
      id="ecosystem"
      className="scroll-mt-20 border-t border-hairline py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
            02 / Vertical Stack
          </p>
          <h2 className="mt-3 font-display text-[28px] font-semibold tracking-[-0.03em] text-silkscreen sm:text-4xl">
            Full-stack hardware co-design.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
            Anchored in bare-metal embedded systems and hardwired silicon,
            spanning five engineering layers. Select a pillar to review its CAD
            cross-section, deliverables, and specifications.
          </p>
        </div>

        {/* T-Shaped Architecture Container */}
        <div className="soft-card mt-8 overflow-hidden rounded-2xl sm:mt-10">
          {/* Mobile Compact Pill Selector (< lg) — keeps detail panel immediately visible */}
          <div
            role="tablist"
            aria-label="Nodus Labs five hardware capabilities"
            className="flex gap-2 overflow-x-auto border-b border-hairline bg-subtle/40 p-3 lg:hidden"
          >
            {ECOSYSTEM_PILLARS.map((pillar) => {
              const isActive = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(pillar.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "border-copper bg-copper text-white"
                      : "border-hairline bg-carbon text-ash hover:text-silkscreen"
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">
                    {pillar.index}
                  </span>
                  <span>{pillar.shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Horizontal Bar: 5 Integrated Pillars */}
          <div
            role="tablist"
            aria-label="Nodus Labs five hardware capabilities"
            className="hidden border-b border-hairline lg:grid lg:grid-cols-5"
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
                  className={`group relative flex flex-col justify-between p-5 text-left transition-colors ${
                    idx > 0 ? "border-l border-hairline" : ""
                  } ${
                    isActive
                      ? "bg-subtle/80 text-silkscreen"
                      : "bg-carbon text-ash hover:bg-subtle/40 hover:text-silkscreen"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] transition-colors ${
                      isActive ? "bg-copper" : "bg-transparent group-hover:bg-hairline"
                    }`}
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? "text-copper" : "text-ash/75"
                      }`}
                    >
                      {pillar.index}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        isActive
                          ? "bg-litho/12 text-litho font-medium"
                          : "text-ash/65"
                      }`}
                    >
                      {isActive ? "Active" : pillar.code.replace("NL-ENG-", "")}
                    </span>
                  </div>

                  <div className="mt-3 text-sm font-semibold text-silkscreen">
                    {pillar.shortTitle}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ash">
                    {pillar.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Vertical Anchor Bridge Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle/60 px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-ash sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-copper" />
              <span className="font-semibold text-silkscreen">Vertical Anchor</span>
              <span className="hidden text-ash/60 sm:inline">·</span>
              <span>Bare-Metal Embedded Systems &amp; Hardwired Silicon</span>
            </div>
            <span className="font-mono text-[11px] text-litho sm:text-xs">
              Bus Link: {activePillar.code} ↔ BSL-01 Core
            </span>
          </div>

          {/* Inline Detail Datasheet Panel with Bespoke CAD Schematic */}
          <div
            role="tabpanel"
            aria-label={activePillar.title}
            className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0"
          >
            {/* Left Detail + Bespoke CAD Drawing */}
            <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                  <span className="rounded-full bg-copper/12 px-3 py-0.5 font-medium text-copper">
                    {activePillar.index} · {activePillar.shortTitle}
                  </span>
                  <span className="text-ash">{activePillar.code}</span>
                </div>

                <h3 className="mt-3.5 font-display text-xl font-bold tracking-tight text-silkscreen sm:mt-4 sm:text-2xl">
                  {activePillar.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-ash sm:mt-3 sm:text-base">
                  {activePillar.summary}
                </p>
              </div>

              {/* Bespoke Pillar CAD Blueprint */}
              <div className="mt-5 rounded-2xl border border-hairline bg-[var(--cad-surface)] p-3 sm:mt-6 sm:p-4">
                <PillarCadSchematic pillarId={activePillar.id} />
              </div>

              {/* Co-Design Advantage Box */}
              <div className="mt-4 rounded-2xl border border-hairline bg-subtle/60 p-4 sm:mt-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-litho">
                  <span className="inline-block h-2 w-2 rounded-full bg-litho" />
                  <span>Full-Stack Co-Design Advantage</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-silkscreen">
                  {activePillar.coDesignLink}
                </p>
              </div>
            </div>

            {/* Right Deliverables + Specs Column */}
            <div className="flex flex-col justify-between bg-subtle/35 p-5 sm:p-8 lg:col-span-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ash">
                  Technical Deliverables
                </h4>
                <ul className="mt-4 space-y-3.5">
                  {activePillar.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-silkscreen"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-copper"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2x2 Engineering Spec Grid */}
              <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-hairline bg-carbon">
                {activePillar.specs.map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`p-4 ${idx % 2 === 1 ? "border-l border-hairline" : ""} ${
                      idx >= 2 ? "border-t border-hairline" : ""
                    }`}
                  >
                    <span className="block font-mono text-[10px] tracking-wider text-ash">
                      {spec.label}
                    </span>
                    <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen">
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
