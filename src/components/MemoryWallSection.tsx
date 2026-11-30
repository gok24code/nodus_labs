"use client";

import React, { useState } from "react";
import { ARCHITECTURE_WORKLOADS } from "@/lib/data";

const METRICS = [
  {
    value: "0 MB",
    label: "External VRAM",
    detail: "No off-die DRAM controller or weight shuttle",
    accent: "text-litho",
  },
  {
    value: "< 1 ms",
    label: "Deterministic Latency",
    detail: "Cycle-exact execution with zero cache-miss tail",
    accent: "text-copper",
  },
  {
    value: "10×+",
    label: "Perf / Watt Target",
    detail: "Eliminates von Neumann memory-bus energy tax",
    accent: "text-silkscreen",
  },
  {
    value: "100%",
    label: "Offline Edge Autonomy",
    detail: "Air-gapped operation under passive thermal limits",
    accent: "text-silkscreen",
  },
];

export function MemoryWallSection() {
  const [selectedId, setSelectedId] = useState<string>("vision");
  const workload =
    ARCHITECTURE_WORKLOADS.find((w) => w.id === selectedId) ??
    ARCHITECTURE_WORKLOADS[0];

  return (
    <section
      id="architecture"
      className="scroll-mt-20 border-t border-hairline bg-subtle/45 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
              01 / Architecture
            </p>
            <h2 className="mt-3 font-display text-[28px] font-semibold tracking-[-0.03em] text-silkscreen sm:text-4xl">
              Breaking the edge memory wall.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
              Conventional edge GPUs spend over 80% of their power shuttling
              model weights across external VRAM. Basaltium (
              <span className="font-mono text-silkscreen">BSL-01</span>) builds
              trained weights directly into silicon logic, removing the off-die
              memory bus.
            </p>
          </div>

          {/* Workload Telemetry Selector */}
          <div className="flex w-full flex-col gap-2 lg:w-auto">
            <span className="text-xs font-medium text-ash">
              Benchmark Profile
            </span>
            <div
              role="tablist"
              aria-label="Edge AI workload comparison"
              className="grid grid-cols-3 rounded-full border border-hairline bg-carbon p-1 sm:inline-flex"
            >
              {ARCHITECTURE_WORKLOADS.map((w) => {
                const active = w.id === workload.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(w.id)}
                    className={`rounded-full px-2 py-2 text-center text-[11px] font-medium transition-colors sm:px-3.5 sm:py-1.5 sm:text-xs ${
                      active
                        ? "bg-silkscreen text-obsidian"
                        : "text-ash hover:text-silkscreen"
                    }`}
                  >
                    {w.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side-by-Side Technical CAD & Oscilloscope Comparison */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* LEFT: Legacy Edge GPU + External VRAM */}
          <div className="soft-card flex flex-col overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-thermal" />
                <span className="text-xs font-semibold text-silkscreen">
                  Legacy Edge GPU + External VRAM
                </span>
              </div>
              <span className="rounded-full bg-thermal/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-thermal">
                Von Neumann Bottleneck
              </span>
            </div>

            <div className="space-y-4 bg-[var(--cad-surface)] p-4 sm:p-5">
              {/* Top: Physical 2-Package PCB Substrate Topology */}
              <svg
                viewBox="0 0 460 144"
                className="h-auto w-full rounded-xl"
                role="img"
                aria-label="Physical two-chip PCB layout showing off-die 64-bit LPDDR5 memory wall between GPU die and external VRAM"
              >
                <defs>
                  <pattern
                    id="thermal-hatch"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="var(--cad-void-hatch)" strokeWidth="1" />
                  </pattern>
                </defs>

                <rect x="2" y="2" width="456" height="140" rx="8" fill="var(--cad-panel)" stroke="var(--cad-stroke)" strokeWidth="1" />
                <text x="14" y="18" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7" letterSpacing="1">
                  BOARD TOPOLOGY // DUAL-PACKAGE OFF-DIE WEIGHT FETCH
                </text>

                <g transform="translate(22 30)">
                  <rect x="0" y="0" width="128" height="84" rx="4" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1.1" />
                  {Array.from({ length: 18 }, (_, i) => (
                    <rect
                      key={`g-${i}`}
                      x={10 + (i % 6) * 18}
                      y={12 + Math.floor(i / 6) * 14}
                      width="11"
                      height="8"
                      rx="1"
                      fill={i < 4 ? "var(--cad-thermal-fill)" : "var(--cad-surface)"}
                      stroke={i < 4 ? "var(--color-thermal-red)" : "var(--cad-stroke)"}
                      strokeWidth="0.7"
                    />
                  ))}
                  <text x="64" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="8" fontWeight="600">
                    U1: EDGE GPU
                  </text>
                  <text x="64" y="77" textAnchor="middle" fill="var(--color-thermal-red)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.6">
                    STALLED ON CACHE MISS
                  </text>
                </g>

                <g>
                  <rect x="150" y="42" width="160" height="60" fill="url(#thermal-hatch)" opacity="0.65" />
                  <line x1="150" y1="42" x2="310" y2="42" stroke="var(--color-thermal-red)" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.55" />
                  <line x1="150" y1="102" x2="310" y2="102" stroke="var(--color-thermal-red)" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.55" />

                  {[52, 62, 72, 82, 92].map((y, idx) => (
                    <g key={`bus-${y}`}>
                      <line x1="150" y1={y} x2="310" y2={y} stroke="var(--cad-void-hatch)" strokeWidth="1.6" />
                      <line
                        x1={idx % 2 === 0 ? 150 : 310}
                        y1={y}
                        x2={idx % 2 === 0 ? 310 : 150}
                        y2={y}
                        stroke="var(--color-thermal-red)"
                        strokeWidth="1.8"
                        className="animate-bus-contention"
                      />
                    </g>
                  ))}

                  <line x1="154" y1="115" x2="306" y2="115" stroke="var(--color-thermal-red)" strokeWidth="0.8" />
                  <line x1="154" y1="111" x2="154" y2="119" stroke="var(--color-thermal-red)" strokeWidth="0.8" />
                  <line x1="306" y1="111" x2="306" y2="119" stroke="var(--color-thermal-red)" strokeWidth="0.8" />
                  <text x="230" y="128" textAnchor="middle" fill="var(--color-thermal-red)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8" fontWeight="600">
                    ~18 MM OFF-DIE BUS // MEMORY WALL
                  </text>
                </g>

                <g transform="translate(310 30)">
                  <rect x="0" y="0" width="128" height="84" rx="4" fill="var(--cad-thermal-fill)" stroke="var(--color-thermal-red)" strokeWidth="1.1" />
                  {[10, 22, 34, 46].map((y) => (
                    <rect key={`dr-${y}`} x="10" y={y} width="108" height="7" rx="1" fill="var(--cad-panel)" stroke="var(--cad-void-hatch)" strokeWidth="0.7" />
                  ))}
                  <text x="64" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="8" fontWeight="600">
                    U2: EXT VRAM
                  </text>
                  <text x="64" y="77" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.6">
                    LPDDR5 WEIGHT STORE
                  </text>
                </g>
              </svg>

              {/* Middle: Proportional Energy Tax Bar */}
              <div className="rounded-2xl border border-hairline bg-carbon p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                  <span className="font-medium text-ash">Energy Distribution Per Inference</span>
                  <span className="font-mono font-semibold text-thermal">
                    {workload.legacy.fetchEnergyPct}% Data Movement Tax
                  </span>
                </div>
                <div className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    style={{ width: `${workload.legacy.fetchEnergyPct}%` }}
                    className="h-full bg-thermal/85 transition-[width] duration-300"
                  />
                  <div
                    style={{ width: `${workload.legacy.computeEnergyPct}%` }}
                    className="h-full bg-ash/40 transition-[width] duration-300"
                  />
                </div>
                <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[10px] text-ash">
                  <span className="text-thermal">
                    Off-Die DRAM Fetch ({workload.legacy.fetchEnergyPct}%)
                  </span>
                  <span>MAC Compute ({workload.legacy.computeEnergyPct}%)</span>
                </div>
              </div>

              {/* Bottom: Oscilloscope Latency Jitter Plot */}
              <svg
                viewBox="0 0 460 76"
                className="h-auto w-full rounded-xl border border-hairline bg-[var(--cad-panel)]"
                role="img"
                aria-label="Oscilloscope timing plot showing erratic non-deterministic latency spikes"
              >
                <g stroke="var(--cad-stroke)" strokeWidth="0.6" opacity="0.7">
                  <line x1="18" y1="22" x2="442" y2="22" />
                  <line x1="18" y1="37" x2="442" y2="37" />
                  <line x1="18" y1="52" x2="442" y2="52" />
                  {[80, 140, 200, 260, 320, 380].map((x) => (
                    <line key={`gx-${x}`} x1={x} y1="6" x2={x} y2="62" />
                  ))}
                </g>
                <path
                  d={workload.legacy.jitterTrace}
                  fill="none"
                  stroke="var(--color-thermal-red)"
                  strokeWidth="1.6"
                  strokeLinejoin="miter"
                />
                <text x="18" y="69" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
                  CH1 // INFERENCE LATENCY TRACE
                </text>
                <text x="442" y="69" textAnchor="end" fill="var(--color-thermal-red)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
                  UNBOUNDED P99 JITTER // THERMAL THROTTLE
                </text>
              </svg>
            </div>

            {/* Legacy Metrics Footer */}
            <div className="mt-auto grid grid-cols-2 divide-x divide-y divide-hairline border-t border-hairline bg-carbon">
              <div className="p-4">
                <span className="block text-[11px] text-ash">External Memory</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-thermal">
                  {workload.legacy.vram}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Power Envelope</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen">
                  {workload.legacy.power}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Inference Latency</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-thermal">
                  {workload.legacy.latency}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Off-Die Traffic</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-ash">
                  {workload.legacy.busTraffic}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Nodus Basaltium BSL-01 On-Die Silicon */}
          <div className="soft-card flex flex-col overflow-hidden rounded-3xl border-copper/35">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-subtle/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-litho" />
                <span className="text-xs font-semibold text-silkscreen">
                  Nodus Basaltium (BSL-01) On-Die Silicon
                </span>
              </div>
              <span className="rounded-full bg-litho/12 px-2.5 py-0.5 font-mono text-[10px] font-medium text-litho">
                0 MB External VRAM
              </span>
            </div>

            <div className="space-y-4 bg-[var(--cad-surface)] p-4 sm:p-5">
              {/* Top: Monolithic Single-Die Substrate + Depopulated DRAM Ghost */}
              <svg
                viewBox="0 0 460 144"
                className="h-auto w-full rounded-xl"
                role="img"
                aria-label="Monolithic BSL-01 silicon package with fused weights and depopulated zero external VRAM footprint"
              >
                <defs>
                  <pattern
                    id="depop-hatch"
                    width="7"
                    height="7"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(-45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="7" stroke="var(--cad-depop-hatch)" strokeWidth="1" />
                  </pattern>
                </defs>

                <rect x="2" y="2" width="456" height="140" rx="8" fill="var(--cad-panel)" stroke="var(--cad-stroke)" strokeWidth="1" />
                <text x="14" y="18" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7" letterSpacing="1">
                  BOARD TOPOLOGY // MONOLITHIC WEIGHT-STATIONARY SILICON
                </text>

                {[58, 72, 86].map((y) => (
                  <g key={`k-in-${y}`}>
                    <line x1="16" y1={y} x2="92" y2={y} stroke="var(--cad-stroke)" strokeWidth="1.6" />
                    <line
                      x1="16"
                      y1={y}
                      x2="92"
                      y2={y}
                      stroke="var(--color-litho-ice)"
                      strokeWidth="1.6"
                      className="animate-signal-fast"
                    />
                  </g>
                ))}
                <text x="52" y="48" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.5">
                  LVDS IN
                </text>

                <g transform="translate(92 30)">
                  <rect x="0" y="0" width="166" height="84" rx="4" fill="var(--cad-subpanel)" stroke="var(--color-copper-trace)" strokeWidth="1.3" />
                  <polygon points="0,10 10,0 0,0" fill="var(--color-copper-trace)" />
                  {Array.from({ length: 24 }, (_, i) => {
                    const col = i % 8;
                    const row = Math.floor(i / 8);
                    return (
                      <rect
                        key={`km-${i}`}
                        x={12 + col * 18}
                        y={12 + row * 14}
                        width="14"
                        height="9"
                        rx="1"
                        fill="var(--cad-copper-fill)"
                        stroke={col % 2 === 0 ? "var(--color-copper-trace)" : "var(--color-litho-ice)"}
                        strokeWidth="0.7"
                        opacity="0.9"
                      />
                    );
                  })}
                  <text x="83" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="8" fontWeight="600">
                    U1: BSL-01 DIE
                  </text>
                  <text x="83" y="77" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.6">
                    COMPUTE == WEIGHTS (FUSED)
                  </text>
                </g>

                {[64, 80].map((y) => (
                  <g key={`k-out-${y}`}>
                    <line x1="258" y1={y} x2="308" y2={y} stroke="var(--cad-stroke)" strokeWidth="1.6" />
                    <line
                      x1="258"
                      y1={y}
                      x2="308"
                      y2={y}
                      stroke="var(--color-copper-trace)"
                      strokeWidth="1.6"
                      className="animate-signal-fast"
                    />
                  </g>
                ))}
                <text x="283" y="54" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.3">
                  DET OUT
                </text>

                <g transform="translate(310 30)">
                  <rect
                    x="0"
                    y="0"
                    width="128"
                    height="84"
                    rx="4"
                    fill="url(#depop-hatch)"
                    stroke="var(--cad-stroke-strong)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line x1="8" y1="8" x2="120" y2="76" stroke="var(--cad-stroke)" strokeWidth="0.8" />
                  <line x1="120" y1="8" x2="8" y2="76" stroke="var(--cad-stroke)" strokeWidth="0.8" />
                  <rect x="14" y="27" width="100" height="30" rx="3" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="0.8" />
                  <text x="64" y="40" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.4" fontWeight="600">
                    0 MB EXT VRAM
                  </text>
                  <text x="64" y="51" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.2">
                    FOOTPRINT ELIMINATED
                  </text>
                </g>

                <text x="230" y="128" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
                  SINGLE-PASS LOGIC EXECUTION // ZERO OFF-DIE BUS TRAVERSAL
                </text>
              </svg>

              {/* Middle: Proportional Energy Efficiency Bar */}
              <div className="rounded-2xl border border-hairline bg-carbon p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                  <span className="font-medium text-ash">Energy Distribution Per Inference</span>
                  <span className="font-mono font-semibold text-litho">
                    0% Off-Die Fetch Tax
                  </span>
                </div>
                <div className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-full bg-subtle">
                  <div
                    style={{ width: `${workload.bsl01.computeEnergyPct}%` }}
                    className="h-full bg-copper transition-[width] duration-300"
                  />
                  <div
                    style={{ width: `${workload.bsl01.ioEnergyPct}%` }}
                    className="h-full bg-litho transition-[width] duration-300"
                  />
                </div>
                <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[10px] text-ash">
                  <span className="text-copper">
                    Direct Silicon Compute ({workload.bsl01.computeEnergyPct}%)
                  </span>
                  <span className="text-litho">
                    IO / CTL ({workload.bsl01.ioEnergyPct}%)
                  </span>
                </div>
              </div>

              {/* Bottom: Clock-Locked Deterministic Oscilloscope Trace */}
              <svg
                viewBox="0 0 460 76"
                className="h-auto w-full rounded-xl border border-hairline bg-[var(--cad-panel)]"
                role="img"
                aria-label="Oscilloscope timing plot showing clock-locked sub-millisecond deterministic pulse train"
              >
                <g stroke="var(--cad-stroke)" strokeWidth="0.6" opacity="0.7">
                  <line x1="18" y1="22" x2="442" y2="22" />
                  <line x1="18" y1="37" x2="442" y2="37" />
                  <line x1="18" y1="52" x2="442" y2="52" />
                  {[80, 140, 200, 260, 320, 380].map((x) => (
                    <line key={`kx-${x}`} x1={x} y1="6" x2={x} y2="62" />
                  ))}
                </g>
                <path
                  d={workload.bsl01.lockedTrace}
                  fill="none"
                  stroke="var(--color-litho-ice)"
                  strokeWidth="1.6"
                  strokeLinejoin="miter"
                />
                <text x="18" y="69" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
                  CH2 // BSL-01 IRQ_DONE STROBE
                </text>
                <text x="442" y="69" textAnchor="end" fill="var(--color-litho-ice)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
                  {workload.bsl01.periodLabel}
                </text>
              </svg>
            </div>

            {/* BSL-01 Metrics Footer */}
            <div className="mt-auto grid grid-cols-2 divide-x divide-y divide-hairline border-t border-hairline bg-carbon">
              <div className="p-4">
                <span className="block text-[11px] text-ash">External Memory</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-litho">
                  {workload.bsl01.vram}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Power Envelope</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen">
                  {workload.bsl01.power}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Inference Latency</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-copper">
                  {workload.bsl01.latency}
                </span>
              </div>
              <div className="p-4">
                <span className="block text-[11px] text-ash">Off-Die Traffic</span>
                <span className="mt-1 block font-mono text-xs font-semibold text-litho">
                  {workload.bsl01.busTraffic}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Metric Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <div key={metric.label} className="soft-card rounded-2xl p-4 sm:p-5">
              <div className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${metric.accent}`}>
                {metric.value}
              </div>
              <div className="mt-1.5 text-xs font-semibold text-silkscreen sm:text-sm">
                {metric.label}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ash">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
