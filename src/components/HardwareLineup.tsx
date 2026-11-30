"use client";

import React, { useState } from "react";
import { HARDWARE_LINEUP, type HardwareItem } from "@/lib/data";
import { HardwareFootprintGlyph } from "./CadVisuals";
import { SpecDrawer } from "./SpecDrawer";

export function HardwareLineup() {
  const [selectedItem, setSelectedItem] = useState<HardwareItem | null>(null);
  const flagship = HARDWARE_LINEUP[0];
  const pdfUrl = `/datasheet/${flagship.partNumber.toLowerCase()}.pdf`;

  return (
    <section
      id="hardware"
      className="scroll-mt-20 border-t border-hairline bg-subtle/45 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
              03 / Hardware Datasheet
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-silkscreen sm:text-4xl">
              Flagship silicon specifications.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
              Application-specific inference silicon built from the metal layer
              up to run quantized edge models with no external VRAM.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-ash">
              Part Number:{" "}
              <span className="font-medium text-silkscreen">
                {flagship.partNumber}
              </span>
            </span>
          </div>
        </div>

        {/* Flagship Single-Unit Datasheet Module */}
        <div className="soft-card mt-8 overflow-hidden rounded-2xl sm:mt-10">
          {/* Top Datasheet Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-subtle/70 px-4 py-3.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="font-semibold text-silkscreen">
                {flagship.partNumber}
              </span>
              <span className="text-ash/60">·</span>
              <span className="text-ash">{flagship.revision}</span>
            </div>
            <span className="rounded-full bg-copper/12 px-3 py-1 font-mono text-[11px] font-medium text-copper">
              {flagship.status}
            </span>
          </div>

          {/* 2-Column Flagship Datasheet Body */}
          <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Identity, Mechanical Footprint & Core Metrics */}
            <div className="p-5 sm:p-8 lg:col-span-7">
              <div className="flex items-start gap-3.5 sm:gap-4">
                <HardwareFootprintGlyph id={flagship.id} />
                <div className="min-w-0">
                  <span className="text-xs font-medium text-copper">
                    {flagship.category}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-silkscreen sm:text-4xl">
                    {flagship.name}{" "}
                    <span className="font-mono text-lg font-semibold text-ash sm:text-2xl">
                      ({flagship.partNumber})
                    </span>
                  </h3>
                </div>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-[1.7] text-ash sm:text-[15px]">
                {flagship.description}
              </p>

              {/* 4-Cell Inline Spec Matrix */}
              <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-hairline bg-subtle/50 sm:grid-cols-4">
                <div className="border-r border-b border-hairline p-3.5 sm:border-b-0 sm:p-4">
                  <span className="block text-[11px] text-ash">
                    External VRAM
                  </span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-litho">
                    {flagship.keyMetricValue}
                  </span>
                </div>
                <div className="border-b border-hairline p-3.5 sm:border-r sm:border-b-0 sm:p-4">
                  <span className="block text-[11px] text-ash">Latency</span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-copper">
                    &lt; 1.0 ms
                  </span>
                </div>
                <div className="border-r border-hairline p-3.5 sm:p-4">
                  <span className="block text-[11px] text-ash">Power Budget</span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                    0.8–2.5 W
                  </span>
                </div>
                <div className="p-3.5 sm:p-4">
                  <span className="block text-[11px] text-ash">Package</span>
                  <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                    QFN-64 9×9
                  </span>
                </div>
              </div>

              {/* Pinout Quick Overview Strip */}
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {flagship.pinoutSummary.map((bank) => (
                  <div
                    key={bank.group}
                    className="rounded-xl border border-hairline bg-subtle/35 px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-silkscreen">
                        {bank.group}
                      </span>
                      <span className="text-copper">Pins {bank.pins}</span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-ash">
                      {bank.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Key Parameters Preview + Datasheet Actions */}
            <div className="flex flex-col justify-between bg-subtle/35 p-5 sm:p-8 lg:col-span-5">
              <div>
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-ash">
                  Electrical &amp; Architectural Snapshot
                </h4>
                <dl className="mt-4 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-carbon">
                  {flagship.parameters.slice(0, 6).map((param, idx) => (
                    <div
                      key={param.label}
                      className={`flex flex-col gap-0.5 px-4 py-3 ${
                        idx % 2 === 1 ? "bg-subtle/30" : ""
                      }`}
                    >
                      <dt className="text-xs text-ash">{param.label}</dt>
                      <dd className="font-mono text-[12.5px] font-medium leading-snug text-silkscreen">
                        {param.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-copper px-5 py-3 text-xs font-semibold text-white transition-all hover:brightness-110 sm:text-[13px]"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 2.5H9.5L13 6V13.5H4V2.5Z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9.5 2.5V6H13"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Open Full Datasheet (PDF) ↗</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSelectedItem(flagship)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full border border-hairline bg-carbon px-5 py-2.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper/60 hover:text-copper sm:text-[13px]"
                >
                  <span>Interactive Spec Sheet</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Spacious Interactive Spec Sheet Drawer */}
      <SpecDrawer item={selectedItem} onClose={() => setSelectedItem(null)} />
    </section>
  );
}
