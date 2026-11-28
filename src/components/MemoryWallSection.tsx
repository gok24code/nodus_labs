"use client";

import React, { useState } from "react";
import { CornerMarkers } from "./BrandMark";

interface WorkloadProfile {
  id: string;
  shortLabel: string;
  legacy: {
    vram: string;
    power: string;
    latency: string;
    busTraffic: string;
    fetchEnergyPct: number;
    computeEnergyPct: number;
    jitterTrace: string;
  };
  klast: {
    vram: string;
    power: string;
    latency: string;
    busTraffic: string;
    computeEnergyPct: number;
    ioEnergyPct: number;
    lockedTrace: string;
    periodLabel: string;
  };
}

const WORKLOADS: WorkloadProfile[] = [
  {
    id: "vision",
    shortLabel: "EDGE VISION",
    legacy: {
      vram: "2,048 MB LPDDR5",
      power: "18.4 W (FAN REQ)",
      latency: "14.6 ms (P99 JITTER)",
      busTraffic: "19.2 GB/s STALLED",
      fetchEnergyPct: 82,
      computeEnergyPct: 18,
      jitterTrace:
        "M 18 52 H 44 V 24 H 72 V 52 H 106 V 14 H 154 V 52 H 188 V 32 H 214 V 52 H 256 V 10 H 312 V 52 H 352 V 28 H 386 V 52 H 442",
    },
    klast: {
      vram: "0 MB EXTERNAL",
      power: "1.6 W (PASSIVE)",
      latency: "0.42 ms (EXACT)",
      busTraffic: "0 B/s OFF-DIE",
      computeEnergyPct: 94,
      ioEnergyPct: 6,
      lockedTrace:
        "M 18 52 H 42 V 22 H 58 V 52 H 112 V 22 H 128 V 52 H 182 V 22 H 198 V 52 H 252 V 22 H 268 V 52 H 322 V 22 H 338 V 52 H 392 V 22 H 408 V 52 H 442",
      periodLabel: "Δt = 0.42 MS ±0.00 MS // CLOCK-LOCKED",
    },
  },
  {
    id: "anomaly",
    shortLabel: "ANOMALY 10KHZ",
    legacy: {
      vram: "1,024 MB LPDDR4X",
      power: "11.2 W (THROTTLED)",
      latency: "8.9 ms (DMA QUEUE)",
      busTraffic: "9.4 GB/s CONTENDED",
      fetchEnergyPct: 78,
      computeEnergyPct: 22,
      jitterTrace:
        "M 18 52 H 56 V 28 H 84 V 52 H 126 V 18 H 168 V 52 H 210 V 36 H 236 V 52 H 276 V 16 H 316 V 52 H 370 V 26 H 404 V 52 H 442",
    },
    klast: {
      vram: "0 MB EXTERNAL",
      power: "0.9 W (PASSIVE)",
      latency: "0.18 ms (EXACT)",
      busTraffic: "0 B/s OFF-DIE",
      computeEnergyPct: 96,
      ioEnergyPct: 4,
      lockedTrace:
        "M 18 52 H 34 V 22 H 44 V 52 H 84 V 22 H 94 V 52 H 134 V 22 H 144 V 52 H 184 V 22 H 194 V 52 H 234 V 22 H 244 V 52 H 284 V 22 H 294 V 52 H 334 V 22 H 344 V 52 H 384 V 22 H 394 V 52 H 442",
      periodLabel: "Δt = 0.18 MS ±0.00 MS // ZERO DMA QUEUE",
    },
  },
  {
    id: "control",
    shortLabel: "MOTOR LOOP",
    legacy: {
      vram: "4,096 MB SHARED",
      power: "24.0 W (HEATSINK)",
      latency: "19.4 ms (OS MISS)",
      busTraffic: "28.1 GB/s SATURATED",
      fetchEnergyPct: 86,
      computeEnergyPct: 14,
      jitterTrace:
        "M 18 52 H 38 V 12 H 94 V 52 H 130 V 34 H 158 V 52 H 196 V 8 H 264 V 52 H 312 V 24 H 346 V 52 H 378 V 14 H 424 V 52 H 442",
    },
    klast: {
      vram: "0 MB EXTERNAL",
      power: "2.1 W (PASSIVE)",
      latency: "0.31 ms (EXACT)",
      busTraffic: "0 B/s OFF-DIE",
      computeEnergyPct: 93,
      ioEnergyPct: 7,
      lockedTrace:
        "M 18 52 H 40 V 22 H 54 V 52 H 100 V 22 H 114 V 52 H 160 V 22 H 174 V 52 H 220 V 22 H 234 V 52 H 280 V 22 H 294 V 52 H 340 V 22 H 354 V 52 H 400 V 22 H 414 V 52 H 442",
      periodLabel: "Δt = 0.31 MS ±0.00 MS // HARD REAL-TIME",
    },
  },
];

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
    value: "10x+",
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
  const workload = WORKLOADS.find((w) => w.id === selectedId) ?? WORKLOADS[0];

  return (
    <section
      id="architecture"
      className="scroll-mt-16 border-t border-hairline/75 bg-obsidian/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.16em] text-copper uppercase">
              01 // ARCHITECTURE
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-silkscreen sm:text-4xl">
              Breaking the Edge Memory Wall.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash sm:text-base">
              Conventional Edge GPUs burn over 80% of their power budget shuttling
              model weights across an external VRAM bus. Klast-E1 fuses trained
              weights directly into silicon logic—turning memory bandwidth into a
              physical wire.
            </p>
          </div>

          {/* Workload Telemetry Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] tracking-[0.14em] text-ash uppercase">
              BENCHMARK PROFILE
            </span>
            <div
              role="tablist"
              aria-label="Edge AI workload comparison"
              className="inline-flex flex-wrap border border-hairline bg-carbon"
            >
              {WORKLOADS.map((w, idx) => {
                const active = w.id === workload.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(w.id)}
                    className={`px-3 py-2 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] transition-colors ${
                      idx > 0 ? "border-l border-hairline" : ""
                    } ${
                      active
                        ? "bg-silkscreen text-obsidian font-semibold"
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
        <div className="relative mt-10 grid grid-cols-1 border border-hairline lg:grid-cols-2">
          <CornerMarkers />

          {/* LEFT: Legacy Edge GPU + External VRAM */}
          <div className="flex flex-col border-b border-hairline bg-carbon lg:border-r lg:border-b-0">
            <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 bg-thermal" />
                <span className="font-mono text-xs font-semibold tracking-[0.1em] text-silkscreen">
                  LEGACY EDGE GPU + EXTERNAL VRAM
                </span>
              </div>
              <span className="border border-thermal/40 bg-thermal/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-thermal">
                VON NEUMANN BOTTLENECK
              </span>
            </div>

            <div className="space-y-4 bg-[var(--cad-surface)] p-4 sm:p-5">
              {/* Top: Physical 2-Package PCB Substrate Topology */}
              <svg
                viewBox="0 0 460 144"
                className="h-auto w-full"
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

                <rect x="2" y="2" width="456" height="140" fill="var(--cad-panel)" stroke="var(--cad-stroke)" strokeWidth="1" />
                <text x="14" y="18" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7" letterSpacing="1">
                  BOARD TOPOLOGY // DUAL-PACKAGE OFF-DIE WEIGHT FETCH
                </text>

                {/* Left Package: Edge GPU BGA */}
                <g transform="translate(22 30)">
                  <rect x="0" y="0" width="128" height="84" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1.1" />
                  {Array.from({ length: 18 }, (_, i) => (
                    <rect
                      key={`g-${i}`}
                      x={10 + (i % 6) * 18}
                      y={12 + Math.floor(i / 6) * 14}
                      width="11"
                      height="8"
                      fill={i < 4 ? "var(--cad-thermal-fill)" : "var(--cad-surface)"}
                      stroke={i < 4 ? "var(--color-thermal-red)" : "var(--cad-stroke)"}
                      strokeWidth="0.7"
                    />
                  ))}
                  <text x="64" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="8" fontWeight="600">
                    U1: EDGE GPU
                  </text>
                  <text x="64" y="77" textAnchor="middle" fill="var(--color-thermal-red)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.6">
                    STALLED ON CACHE MISS
                  </text>
                </g>

                {/* Congested 64-Bit Off-Die PCB Bus Channel */}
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
                  <text x="230" y="128" textAnchor="middle" fill="var(--color-thermal-red)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8" fontWeight="600">
                    ~18 MM OFF-DIE BUS // MEMORY WALL
                  </text>
                </g>

                {/* Right Package: External LPDDR5 VRAM */}
                <g transform="translate(310 30)">
                  <rect x="0" y="0" width="128" height="84" fill="var(--cad-thermal-fill)" stroke="var(--color-thermal-red)" strokeWidth="1.1" />
                  {[10, 22, 34, 46].map((y) => (
                    <rect key={`dr-${y}`} x="10" y={y} width="108" height="7" fill="var(--cad-panel)" stroke="var(--cad-void-hatch)" strokeWidth="0.7" />
                  ))}
                  <text x="64" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="8" fontWeight="600">
                    U2: EXT VRAM
                  </text>
                  <text x="64" y="77" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.6">
                    LPDDR5 WEIGHT STORE
                  </text>
                </g>
              </svg>

              {/* Middle: Proportional Energy Tax Bar */}
              <div className="border border-hairline bg-carbon p-3">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-ash">ENERGY DISTRIBUTION PER INFERENCE</span>
                  <span className="text-thermal font-semibold">
                    {workload.legacy.fetchEnergyPct}% DATA MOVEMENT TAX
                  </span>
                </div>
                <div className="mt-2 flex h-4 w-full border border-hairline bg-obsidian">
                  <div
                    style={{ width: `${workload.legacy.fetchEnergyPct}%` }}
                    className="h-full bg-thermal/85 transition-[width] duration-300"
                  />
                  <div
                    style={{ width: `${workload.legacy.computeEnergyPct}%` }}
                    className="h-full border-l border-obsidian bg-ash/45 transition-[width] duration-300"
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[9px] text-ash">
                  <span className="text-thermal">
                    OFF-DIE DRAM FETCH ({workload.legacy.fetchEnergyPct}%)
                  </span>
                  <span>MAC COMPUTE ({workload.legacy.computeEnergyPct}%)</span>
                </div>
              </div>

              {/* Bottom: Oscilloscope Latency Jitter Plot */}
              <svg
                viewBox="0 0 460 76"
                className="h-auto w-full border border-hairline bg-[var(--cad-panel)]"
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
                  strokeWidth="1.5"
                  strokeLinejoin="miter"
                />
                <text x="18" y="69" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
                  CH1 // INFERENCE LATENCY TRACE
                </text>
                <text x="442" y="69" textAnchor="end" fill="var(--color-thermal-red)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
                  UNBOUNDED P99 JITTER // THERMAL THROTTLE
                </text>
              </svg>
            </div>

            {/* Legacy Metrics Footer */}
            <div className="mt-auto grid grid-cols-2 divide-x divide-y divide-hairline border-t border-hairline">
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  EXTERNAL MEMORY
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-thermal">
                  {workload.legacy.vram}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  POWER ENVELOPE
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen">
                  {workload.legacy.power}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  INFERENCE LATENCY
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-thermal">
                  {workload.legacy.latency}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  OFF-DIE TRAFFIC
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-ash">
                  {workload.legacy.busTraffic}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Nodus Klast-E1 On-Die Silicon */}
          <div className="flex flex-col bg-carbon">
            <div className="flex items-center justify-between border-b border-hairline px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 bg-litho" />
                <span className="font-mono text-xs font-semibold tracking-[0.1em] text-silkscreen">
                  NODUS KLAST-E1 ON-DIE SILICON
                </span>
              </div>
              <span className="border border-litho/40 bg-litho/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-litho">
                0 MB EXTERNAL VRAM
              </span>
            </div>

            <div className="space-y-4 bg-[var(--cad-surface)] p-4 sm:p-5">
              {/* Top: Monolithic Single-Die Substrate + Depopulated DRAM Ghost */}
              <svg
                viewBox="0 0 460 144"
                className="h-auto w-full"
                role="img"
                aria-label="Monolithic Klast-E1 silicon package with fused weights and depopulated zero external VRAM footprint"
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

                <rect x="2" y="2" width="456" height="140" fill="var(--cad-panel)" stroke="var(--cad-stroke)" strokeWidth="1" />
                <text x="14" y="18" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7" letterSpacing="1">
                  BOARD TOPOLOGY // MONOLITHIC WEIGHT-STATIONARY SILICON
                </text>

                {/* Direct Sensor Ingress Traces */}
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
                <text x="52" y="48" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
                  LVDS IN
                </text>

                {/* Central Monolithic Klast-E1 Package */}
                <g transform="translate(92 30)">
                  <rect x="0" y="0" width="166" height="84" fill="var(--cad-subpanel)" stroke="var(--color-copper-trace)" strokeWidth="1.3" />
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
                        fill="var(--cad-copper-fill)"
                        stroke={col % 2 === 0 ? "var(--color-copper-trace)" : "var(--color-litho-ice)"}
                        strokeWidth="0.7"
                        opacity="0.9"
                      />
                    );
                  })}
                  <text x="83" y="66" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="8" fontWeight="600">
                    U1: KLAST-E1 DIE
                  </text>
                  <text x="83" y="77" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.6">
                    COMPUTE == WEIGHTS (FUSED)
                  </text>
                </g>

                {/* Direct Deterministic Egress Pulse */}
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
                <text x="283" y="54" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.3">
                  DET OUT
                </text>

                {/* Depopulated Ghost Footprint where External VRAM Used to Be */}
                <g transform="translate(310 30)">
                  <rect
                    x="0"
                    y="0"
                    width="128"
                    height="84"
                    fill="url(#depop-hatch)"
                    stroke="var(--cad-stroke-strong)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line x1="8" y1="8" x2="120" y2="76" stroke="var(--cad-stroke)" strokeWidth="0.8" />
                  <line x1="120" y1="8" x2="8" y2="76" stroke="var(--cad-stroke)" strokeWidth="0.8" />
                  <rect x="14" y="27" width="100" height="30" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="0.8" />
                  <text x="64" y="40" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.4" fontWeight="600">
                    0 MB EXT VRAM
                  </text>
                  <text x="64" y="51" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.2">
                    FOOTPRINT ELIMINATED
                  </text>
                </g>

                <text x="230" y="128" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
                  SINGLE-PASS LOGIC EXECUTION // ZERO OFF-DIE BUS TRAVERSAL
                </text>
              </svg>

              {/* Middle: Proportional Energy Efficiency Bar */}
              <div className="border border-hairline bg-carbon p-3">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-ash">ENERGY DISTRIBUTION PER INFERENCE</span>
                  <span className="text-litho font-semibold">
                    0% OFF-DIE FETCH TAX
                  </span>
                </div>
                <div className="mt-2 flex h-4 w-full border border-hairline bg-obsidian">
                  <div
                    style={{ width: `${workload.klast.computeEnergyPct}%` }}
                    className="h-full bg-copper transition-[width] duration-300"
                  />
                  <div
                    style={{ width: `${workload.klast.ioEnergyPct}%` }}
                    className="h-full border-l border-obsidian bg-litho transition-[width] duration-300"
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[9px] text-ash">
                  <span className="text-copper">
                    DIRECT SILICON COMPUTE ({workload.klast.computeEnergyPct}%)
                  </span>
                  <span className="text-litho">
                    IO / CTL ({workload.klast.ioEnergyPct}%)
                  </span>
                </div>
              </div>

              {/* Bottom: Clock-Locked Deterministic Oscilloscope Trace */}
              <svg
                viewBox="0 0 460 76"
                className="h-auto w-full border border-hairline bg-[var(--cad-panel)]"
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
                  d={workload.klast.lockedTrace}
                  fill="none"
                  stroke="var(--color-litho-ice)"
                  strokeWidth="1.5"
                  strokeLinejoin="miter"
                />
                <text x="18" y="69" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
                  CH2 // KLAST-E1 IRQ_DONE STROBE
                </text>
                <text x="442" y="69" textAnchor="end" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
                  {workload.klast.periodLabel}
                </text>
              </svg>
            </div>

            {/* Klast-E1 Metrics Footer */}
            <div className="mt-auto grid grid-cols-2 divide-x divide-y divide-hairline border-t border-hairline">
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  EXTERNAL MEMORY
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-litho">
                  {workload.klast.vram}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  POWER ENVELOPE
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen">
                  {workload.klast.power}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  INFERENCE LATENCY
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-copper">
                  {workload.klast.latency}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[10px] tracking-[0.1em] text-ash">
                  OFF-DIE TRAFFIC
                </span>
                <span className="mt-1 block font-mono text-xs font-semibold text-litho">
                  {workload.klast.busTraffic}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Datasheet Metric Strip */}
        <div className="mt-6 grid grid-cols-2 border border-hairline bg-carbon lg:grid-cols-4">
          {METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className={`p-5 ${
                idx % 2 === 1 ? "border-l border-hairline" : ""
              } ${idx >= 2 ? "border-t border-hairline lg:border-t-0 lg:border-l" : ""}`}
            >
              <div className={`font-mono text-2xl font-bold tracking-tight sm:text-3xl ${metric.accent}`}>
                {metric.value}
              </div>
              <div className="mt-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-silkscreen uppercase">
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
