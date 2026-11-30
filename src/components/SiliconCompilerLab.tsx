"use client";

import React, { useState } from "react";

type ModelId = "vision" | "vibration" | "control" | "acoustic";
type PrecisionId = "int8" | "int4" | "ternary";

interface ModelPreset {
  id: ModelId;
  name: string;
  file: string;
  params: string;
  domain: string;
  baseLatencyMs: number;
  basePowerW: number;
  baseGatesK: number;
  legacyLatencyMs: number;
  legacyPowerW: number;
  activeCells: number; // out of 32 visual die tiles
}

const MODELS: ModelPreset[] = [
  {
    id: "vision",
    name: "Edge Vision Detector",
    file: "yolov8n_edge.onnx",
    params: "3.2M params",
    domain: "LVDS 4-Lane Camera",
    baseLatencyMs: 0.56,
    basePowerW: 2.05,
    baseGatesK: 640,
    legacyLatencyMs: 14.6,
    legacyPowerW: 18.4,
    activeCells: 27,
  },
  {
    id: "vibration",
    name: "10kHz Anomaly Conv1D",
    file: "bearing_fault_1d.pt",
    params: "620K params",
    domain: "High-Speed IMU / ADC",
    baseLatencyMs: 0.24,
    basePowerW: 1.15,
    baseGatesK: 210,
    legacyLatencyMs: 8.9,
    legacyPowerW: 11.2,
    activeCells: 18,
  },
  {
    id: "control",
    name: "Closed-Loop Policy MLP",
    file: "actuator_policy.onnx",
    params: "1.4M params",
    domain: "CAN-FD / Motor Loop",
    baseLatencyMs: 0.39,
    basePowerW: 1.58,
    baseGatesK: 390,
    legacyLatencyMs: 19.4,
    legacyPowerW: 24.0,
    activeCells: 23,
  },
  {
    id: "acoustic",
    name: "Acoustic Classifier CNN",
    file: "perimeter_audio.onnx",
    params: "980K params",
    domain: "I2S Mic Array",
    baseLatencyMs: 0.29,
    basePowerW: 1.24,
    baseGatesK: 280,
    legacyLatencyMs: 11.2,
    legacyPowerW: 12.6,
    activeCells: 20,
  },
];

const PRECISIONS: {
  id: PrecisionId;
  label: string;
  sub: string;
  latencyMult: number;
  powerMult: number;
  gateMult: number;
  utilBonus: number;
}[] = [
  {
    id: "int8",
    label: "INT8",
    sub: "Max fidelity",
    latencyMult: 1.0,
    powerMult: 1.0,
    gateMult: 1.0,
    utilBonus: 0,
  },
  {
    id: "int4",
    label: "INT4 Fused",
    sub: "Recommended",
    latencyMult: 0.74,
    powerMult: 0.76,
    gateMult: 0.62,
    utilBonus: -4,
  },
  {
    id: "ternary",
    label: "Ternary 1.58b",
    sub: "Multiplier-free",
    latencyMult: 0.56,
    powerMult: 0.58,
    gateMult: 0.41,
    utilBonus: -8,
  },
];

export function SiliconCompilerLab() {
  const [modelId, setModelId] = useState<ModelId>("vision");
  const [precisionId, setPrecisionId] = useState<PrecisionId>("int4");
  const [copied, setCopied] = useState(false);

  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[0];
  const prec = PRECISIONS.find((p) => p.id === precisionId) ?? PRECISIONS[1];

  const latencyMs = (model.baseLatencyMs * prec.latencyMult).toFixed(2);
  const powerW = (model.basePowerW * prec.powerMult).toFixed(2);
  const gatesK = Math.round(model.baseGatesK * prec.gateMult);
  const cycles = Math.round(Number(latencyMs) * 800_000);
  const latencySpeedup = Math.round(model.legacyLatencyMs / Number(latencyMs));
  const perfPerWatt = (
    (model.legacyPowerW / Number(powerW)) *
    (model.legacyLatencyMs / Number(latencyMs)) *
    0.045
  ).toFixed(1);
  const litTiles = Math.max(8, Math.min(32, model.activeCells + prec.utilBonus));
  const utilizationPct = Math.round((litTiles / 32) * 100);

  const cliCommand = `nodus-cc compile ${model.file} --target=bsl-01 --quant=${precisionId} --vram=0 --emit=sv,gdsii`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <section
      id="compiler-lab"
      className="scroll-mt-20 relative overflow-hidden bg-[#0A0A0B] py-16 text-[#F5F5F7] sm:py-24 lg:py-28"
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.08em] text-[#98989D] uppercase">
              NODUS-CC / Compiler Estimator
            </p>
            <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#F5F5F7] sm:text-4xl">
              Compile models directly into BSL-01 gates.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98989D] sm:text-base">
              Choose a workload and numeric precision to estimate how{" "}
              <span className="font-mono text-[#F5F5F7]">NODUS-CC</span> maps
              quantized weights into fixed on-die logic, showing expected cycle
              latency, gate count, and passive thermal draw.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            {PRECISIONS.map((p) => {
              const active = p.id === precisionId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPrecisionId(p.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left transition-colors sm:px-4 sm:py-2.5 ${
                    active
                      ? "border-[#2997FF] bg-[#2997FF]/12 text-white"
                      : "border-white/10 bg-[#141416] text-[#98989D] hover:border-white/25 hover:text-white"
                  }`}
                >
                  <span className="block font-mono text-[11px] font-medium sm:text-xs">
                    {p.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] opacity-75">
                    {p.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Console Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-6 lg:grid-cols-12">
          {/* Left: Model Selector + Live 4-Stage Pipeline */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-7">
            {/* Model Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MODELS.map((item) => {
                const active = item.id === modelId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setModelId(item.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-all sm:p-4 ${
                      active
                        ? "border-[#2997FF]/70 bg-[#181B22] shadow-[0_12px_32px_-12px_rgba(41,151,255,0.35)]"
                        : "border-white/10 bg-[#141416] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        {item.name}
                      </span>
                      {active && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#2997FF]" />
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[11px] text-[#86868B]">
                      <span className="truncate">{item.file}</span>
                      <span className="text-[#C9B49A]">{item.params}</span>
                    </div>
                    <div className="mt-2 text-[11px] text-[#A1A1A6]">
                      Ingress: {item.domain}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Lowering Pipeline Visualizer */}
            <div className="rounded-2xl border border-white/12 bg-[#121316] p-4 sm:rounded-3xl sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                <span className="font-mono text-[#A1A1A6]">
                  LOWERING PIPELINE · BIT-EXACT FLOW
                </span>
                <span className="font-mono text-[#30D158]">
                  0 MB EXT VRAM VERIFIED
                </span>
              </div>

              {/* Mobile-Readable 2x2 Stage Grid */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:hidden">
                {[
                  { step: "01", title: "GRAPH IR", sub: model.file, color: "text-[#A1A1A6] border-white/20" },
                  { step: "02", title: prec.label.toUpperCase(), sub: "PRUNE + FOLD", color: "text-[#2997FF] border-[#2997FF]/50" },
                  { step: "03", title: "SV NETLIST", sub: `${gatesK}K GATES`, color: "text-[#C9B49A] border-[#C9B49A]/50" },
                  { step: "04", title: "BSL-01 DIE", sub: `${latencyMs} MS LOCK`, color: "text-[#30D158] border-[#30D158]/50" },
                ].map((stage) => (
                  <div
                    key={stage.step}
                    className={`rounded-xl border bg-[#191B20] p-3 font-mono ${stage.color}`}
                  >
                    <span className="block text-[10px] font-semibold">{stage.step}</span>
                    <span className="mt-1 block text-xs font-bold text-[#F5F5F7]">
                      {stage.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-[#86868B]">
                      {stage.sub}
                    </span>
                  </div>
                ))}
              </div>

              {/* Desktop Vector SVG Pipeline */}
              <svg
                viewBox="0 0 560 96"
                className="mt-4 hidden h-auto w-full sm:block"
                role="img"
                aria-label="NODUS-CC 4-stage model to hardwired silicon compilation pipeline"
              >
                {/* Animated Connecting Data Bus */}
                <line
                  x1="64"
                  y1="44"
                  x2="496"
                  y2="44"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="2"
                />
                <line
                  x1="64"
                  y1="44"
                  x2="496"
                  y2="44"
                  stroke="#2997FF"
                  strokeWidth="2"
                  className="animate-signal-fast"
                />

                {[
                  { x: 10, step: "01", title: "GRAPH IR", sub: model.file.slice(0, 14), color: "#A1A1A6" },
                  { x: 150, step: "02", title: prec.label.toUpperCase(), sub: "PRUNE + FOLD", color: "#2997FF" },
                  { x: 290, step: "03", title: "SV NETLIST", sub: `${gatesK}K GATES`, color: "#C9B49A" },
                  { x: 430, step: "04", title: "BSL-01 DIE", sub: `${latencyMs} MS LOCK`, color: "#30D158" },
                ].map((stage) => (
                  <g key={stage.step}>
                    <rect
                      x={stage.x}
                      y="14"
                      width="120"
                      height="60"
                      rx="12"
                      fill="#191B20"
                      stroke={stage.color}
                      strokeOpacity="0.65"
                      strokeWidth="1.1"
                    />
                    <text
                      x={stage.x + 12}
                      y="30"
                      fill={stage.color}
                      fontFamily="var(--font-ibm-plex-mono), monospace"
                      fontSize="8.5"
                      fontWeight="600"
                    >
                      {stage.step}
                    </text>
                    <text
                      x={stage.x + 12}
                      y="46"
                      fill="#F5F5F7"
                      fontFamily="var(--font-ibm-plex-mono), monospace"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {stage.title}
                    </text>
                    <text
                      x={stage.x + 12}
                      y="61"
                      fill="#86868B"
                      fontFamily="var(--font-ibm-plex-mono), monospace"
                      fontSize="8"
                    >
                      {stage.sub}
                    </text>
                  </g>
                ))}
              </svg>

              {/* Copyable Live CLI Box */}
              <div className="mt-4 flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0A0B0E] px-3.5 py-2.5 font-mono text-[11px] sm:px-4 sm:py-3 sm:text-xs">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[#D2D2D7]">
                  <span className="text-[#2997FF]">$</span> {cliCommand}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] text-white transition-colors hover:border-[#2997FF] hover:text-[#2997FF]"
                >
                  {copied ? "Copied ✓" : "Copy CLI"}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Silicon Die Utilization Heatmap + Exact Telemetry Readouts */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#2997FF]/35 bg-[#12141A] p-4 shadow-[0_24px_64px_-24px_rgba(41,151,255,0.3)] sm:rounded-3xl sm:p-6 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-white">
                  BSL-01 DIE FLOORPLAN ALLOCATION
                </span>
                <span className="rounded-full bg-[#30D158]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#30D158]">
                  {utilizationPct}% Active Fabric
                </span>
              </div>

              {/* 8x4 Interactive Systolic Die Heatmap */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#090B0F] p-3.5 sm:p-4">
                <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
                  {Array.from({ length: 32 }, (_, idx) => {
                    const active = idx < litTiles;
                    const isHot = active && idx % 5 === 0;
                    return (
                      <div
                        key={`tile-${idx}`}
                        className="h-5 rounded-[4px] border transition-all duration-300 sm:h-6 sm:rounded-[5px]"
                        style={{
                          backgroundColor: active
                            ? isHot
                              ? "rgba(48, 209, 88, 0.36)"
                              : "rgba(41, 151, 255, 0.28)"
                            : "rgba(255, 255, 255, 0.03)",
                          borderColor: active
                            ? isHot
                              ? "rgba(48, 209, 88, 0.7)"
                              : "rgba(41, 151, 255, 0.6)"
                            : "rgba(255, 255, 255, 0.08)",
                          boxShadow: active
                            ? isHot
                              ? "0 0 10px rgba(48,209,88,0.22)"
                              : "0 0 8px rgba(41,151,255,0.18)"
                            : "none",
                        }}
                      />
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#86868B]">
                  <span>FUSED MAC TILES: {litTiles}/32</span>
                  <span>DRAM PHY: 0 MM²</span>
                </div>
              </div>

              {/* 4 Live Synthesized Metrics */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#191B22] p-3 sm:p-3.5">
                  <span className="block text-[11px] text-[#86868B]">
                    Deterministic Latency
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[#2997FF] sm:text-xl">
                    {latencyMs} ms
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-[#A1A1A6]">
                    {cycles.toLocaleString()} clk @ 800MHz
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#191B22] p-3 sm:p-3.5">
                  <span className="block text-[11px] text-[#86868B]">
                    Passive Thermal Draw
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[#30D158] sm:text-xl">
                    {powerW} W
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-[#A1A1A6]">
                    Fanless · 0 dB acoustic
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#191B22] p-3 sm:p-3.5">
                  <span className="block text-[11px] text-[#86868B]">
                    Tail Latency Gain
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-white sm:text-xl">
                    {latencySpeedup}× faster
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-[#A1A1A6]">
                    vs {model.legacyLatencyMs} ms Edge GPU
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#191B22] p-3 sm:p-3.5">
                  <span className="block text-[11px] text-[#86868B]">
                    System Perf / Watt
                  </span>
                  <span className="mt-1 block font-mono text-lg font-bold text-[#C9B49A] sm:text-xl">
                    {perfPerWatt}×
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] text-[#A1A1A6]">
                    {gatesK}K hardwired gates
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-white/10 pt-4 font-mono text-[11px] text-[#A1A1A6]">
              Target package:{" "}
              <span className="text-white font-semibold">BSL-01 QFN-64</span> ·
              Cycle-exact RTL freeze verified on FPGA prototype.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
