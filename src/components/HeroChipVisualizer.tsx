"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BSL01_CALLOUTS } from "@/lib/data";

type VisualizerMode = "model3d" | "schematic";
type LayerId = "lid" | "die" | "leadframe" | "pcb";

const CAMERA_PRESETS = {
  iso: { pitch: 50, yaw: -28 },
  top: { pitch: 8, yaw: 0 },
  side: { pitch: 68, yaw: -14 },
};

const TECH_PCB_SLICES = [
  { z: -9, bg: "#0E0F12" },
  { z: -6.5, bg: "#15161C" },
  { z: -4, bg: "#27231E" },
  { z: -2, bg: "#9E8B74" },
  { z: 0, bg: "#1A1B20" },
];

const TECH_LID_SLICES = [
  { z: 0, bg: "#14151A" },
  { z: 3, bg: "#1D1E24" },
  { z: 6, bg: "#262830" },
  { z: 9, bg: "#31333D" },
  { z: 12, bg: "#3A3D47" },
  { z: 15, bg: "#2E3039" },
];

const LAYER_SPECS: Record<
  LayerId,
  { code: string; name: string; spec: string; detail: string }
> = {
  lid: {
    code: "L4",
    name: "ANODIZED TITANIUM LID",
    spec: "BEAD-BLASTED MATTE // LASER ETCHED",
    detail:
      "Low-stress thermal encapsulation with precision chamfered bezel and flush passive heat conduction path.",
  },
  die: {
    code: "L3",
    name: "HARDWIRED SILICON DIE",
    spec: "18.4 MM² // 0 MB EXT VRAM",
    detail:
      "4-quadrant systolic MAC array with trained INT4 weights fused directly into metal-layer logic. DRAM PHY omitted.",
  },
  leadframe: {
    code: "L2",
    name: "ENIG QFN-64 LEADFRAME",
    spec: "0.50 MM PITCH // EXPOSED EPAD",
    detail:
      "64 brushed-ENIG perimeter contacts with central thermal ground paddle and solder heat sink array.",
  },
  pcb: {
    code: "L1",
    name: "6-LAYER CARRIER PCB",
    spec: "1.60 MM TG170 // 100Ω DIFF",
    detail:
      "Satin-black HDI substrate with length-matched LVDS lanes, low-noise PDN decoupling, and ground via shield.",
  },
};

export function HeroChipVisualizer() {
  const [mode, setMode] = useState<VisualizerMode>("model3d");
  const [activeCalloutId, setActiveCalloutId] = useState<string>("weight-matrix");

  // Interactive 3D State
  const [exploded, setExploded] = useState<boolean>(false);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activeLayer, setActiveLayer] = useState<LayerId | null>(null);
  const [pulseCount, setPulseCount] = useState<number>(12);
  const [pulseActive, setPulseActive] = useState<boolean>(false);
  const [measuredLatency, setMeasuredLatency] = useState<string>("0.41 ms");

  // Direct DOM refs for zero-rerender 60fps physics loop
  const worldRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const telemetryRef = useRef<HTMLSpanElement | null>(null);
  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Physics state kept outside React state for silky 60fps animation
  const physicsRef = useRef({
    pitch: CAMERA_PRESETS.iso.pitch,
    yaw: CAMERA_PRESETS.iso.yaw,
    targetPitch: CAMERA_PRESETS.iso.pitch,
    targetYaw: CAMERA_PRESETS.iso.yaw,
    velYaw: 0,
    velPitch: 0,
    hoverOffsetX: 0,
    hoverOffsetY: 0,
    targetHoverX: 0,
    targetHoverY: 0,
    dragging: false,
    hovering: false,
    autoOrbit: true,
    pointerStartX: 0,
    pointerStartY: 0,
    pointerLastX: 0,
    pointerLastY: 0,
    pointerTravel: 0,
  });

  useEffect(() => {
    physicsRef.current.autoOrbit = autoOrbit;
  }, [autoOrbit]);

  const fireInferencePulse = useCallback(() => {
    setPulseCount((prev) => prev + 1);
    const deterministicVariants = ["0.39 ms", "0.40 ms", "0.41 ms", "0.42 ms"];
    setMeasuredLatency(
      deterministicVariants[Math.floor(Math.random() * deterministicVariants.length)]
    );
    setPulseActive(false);
    // Restart animation cleanly on next frame
    requestAnimationFrame(() => {
      setPulseActive(true);
    });
    if (pulseTimeoutRef.current) {
      clearTimeout(pulseTimeoutRef.current);
    }
    pulseTimeoutRef.current = setTimeout(() => {
      setPulseActive(false);
    }, 760);
  }, []);

  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
    };
  }, []);

  // Locked 60fps physics loop (magnetic cursor tilt + flick inertia + gentle studio orbit)
  useEffect(() => {
    if (mode !== "model3d") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let frame = 0;

    const tick = () => {
      const p = physicsRef.current;

      if (!p.dragging) {
        // Gentle idle studio orbit when enabled and not actively hovered
        if (p.autoOrbit && !p.hovering && !prefersReducedMotion) {
          p.targetYaw += 0.16;
        }

        // Apply flick inertia smoothly
        if (Math.abs(p.velYaw) > 0.01 || Math.abs(p.velPitch) > 0.01) {
          p.targetYaw += p.velYaw;
          p.targetPitch = Math.max(4, Math.min(78, p.targetPitch + p.velPitch));
          p.velYaw *= 0.92;
          p.velPitch *= 0.9;
        }
      }

      // Smooth spring interpolation toward target orientation + magnetic cursor tilt
      p.pitch += (p.targetPitch - p.pitch) * 0.12;
      p.yaw += (p.targetYaw - p.yaw) * 0.12;
      p.hoverOffsetX += (p.targetHoverX - p.hoverOffsetX) * 0.1;
      p.hoverOffsetY += (p.targetHoverY - p.hoverOffsetY) * 0.1;

      const finalPitch = Math.max(2, Math.min(82, p.pitch + p.hoverOffsetY));
      const finalYaw = p.yaw + p.hoverOffsetX;

      if (worldRef.current) {
        worldRef.current.style.transform = `rotateX(${finalPitch.toFixed(
          2
        )}deg) rotateZ(${finalYaw.toFixed(2)}deg)`;
      }

      if (sheenRef.current) {
        const angle = Math.round(135 + finalYaw * 0.45);
        const shiftX = Math.round(36 + p.hoverOffsetX * 2.5);
        const shiftY = Math.round(28 - p.hoverOffsetY * 2.5);
        sheenRef.current.style.background = `radial-gradient(circle at ${shiftX}% ${shiftY}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 36%, transparent 64%), linear-gradient(${angle}deg, #33353D 0%, #1F2127 48%, #121318 100%)`;
      }

      // Update numeric Euler telemetry every 6 frames (~10Hz) without React re-renders
      frame += 1;
      if (frame % 6 === 0 && telemetryRef.current) {
        const normalizedYaw = (((Math.round(finalYaw) + 180) % 360) + 360) % 360 - 180;
        telemetryRef.current.textContent = `TILT ${Math.round(
          finalPitch
        )}° // SPIN ${normalizedYaw}°`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const activeCallout =
    BSL01_CALLOUTS.find((c) => c.id === activeCalloutId) ?? BSL01_CALLOUTS[0];

  const handleStageMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (p.dragging) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    p.hovering = true;
    p.targetHoverX = nx * 16;
    p.targetHoverY = -ny * 12;
  };

  const handleStageMouseLeave = () => {
    const p = physicsRef.current;
    p.hovering = false;
    p.targetHoverX = 0;
    p.targetHoverY = 0;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.pointerType !== "touch") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const p = physicsRef.current;
    p.dragging = true;
    p.velYaw = 0;
    p.velPitch = 0;
    p.pointerStartX = event.clientX;
    p.pointerStartY = event.clientY;
    p.pointerLastX = event.clientX;
    p.pointerLastY = event.clientY;
    p.pointerTravel = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const dx = event.clientX - p.pointerLastX;
    const dy = event.clientY - p.pointerLastY;
    p.pointerLastX = event.clientX;
    p.pointerLastY = event.clientY;
    p.pointerTravel += Math.hypot(dx, dy);

    p.targetYaw -= dx * 0.55;
    p.velYaw = -dx * 0.32;
    if (event.pointerType !== "touch") {
      p.targetPitch = Math.max(4, Math.min(78, p.targetPitch - dy * 0.38));
      p.velPitch = -dy * 0.2;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if already released
    }
    p.dragging = false;
    setIsDragging(false);

    // Quick click/tap on the 3D chip fires a live inference pulse!
    if (p.pointerTravel < 7) {
      fireInferencePulse();
    }
  };

  const applyPreset = (preset: keyof typeof CAMERA_PRESETS) => {
    const p = physicsRef.current;
    p.velYaw = 0;
    p.velPitch = 0;
    p.targetPitch = CAMERA_PRESETS[preset].pitch;
    p.targetYaw = CAMERA_PRESETS[preset].yaw;
  };

  const handleToggleExplode = () => {
    setExploded((prev) => {
      const next = !prev;
      setActiveLayer(next ? "die" : null);
      if (next) {
        physicsRef.current.targetPitch = 58;
      }
      return next;
    });
  };

  // Z-axis coordinates for assembled vs exploded 3D strata
  const pcbZ = exploded ? -38 : 0;
  const leadframeZ = exploded ? -4 : 1;
  const dieZ = exploded ? 28 : 5;
  const lidZ = exploded ? 68 : 1;
  const shadowZ = exploded ? -56 : -18;

  const inspectedLayer = activeLayer ? LAYER_SPECS[activeLayer] : null;

  return (
    <div className="soft-card relative overflow-hidden rounded-3xl">
      {/* Top Instrument Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-subtle/70 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 font-mono text-xs tracking-[0.06em] text-ash">
          <span className="inline-block h-2 w-2 rounded-full bg-litho animate-status-blink" />
          <span className="text-silkscreen font-semibold">U1: BSL-01</span>
          <span className="hidden sm:inline text-ash/70">· Interactive 3D</span>
        </div>

        {/* Soft Segmented Toggle */}
        <div
          role="tablist"
          aria-label="BSL-01 die view mode"
          className="inline-flex rounded-full border border-hairline bg-carbon p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "model3d"}
            onClick={() => setMode("model3d")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "model3d"
                ? "bg-silkscreen text-obsidian"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            3D Model
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "schematic"}
            onClick={() => setMode("schematic")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              mode === "schematic"
                ? "bg-silkscreen text-obsidian"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            Schematic &amp; Pinout
          </button>
        </div>
      </div>

      {/* Fixed Height CAD Viewport — Zero CLS across modes */}
      <div className="relative bg-[var(--cad-surface)] bg-cad-dot">
        {mode === "model3d" ? (
          <div>
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`chip-stage-glow relative h-[300px] sm:h-[410px] w-full overflow-hidden select-none touch-pan-y ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            aria-label="Interactive 3D hardware model of Basaltium BSL-01 silicon package. Move cursor to tilt, drag to rotate 360 degrees, or click to fire a live inference pulse."
          >
            {/* Top CAD HUD Telemetry Overlay */}
            <div className="pointer-events-none absolute inset-x-3 top-2.5 z-20 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.08em] text-ash sm:top-3 sm:text-[9.5px] sm:tracking-[0.1em]">
              <span ref={telemetryRef}>TILT 55° {"//"} SPIN -34°</span>
              <span className="inline-flex items-center gap-1.5 text-[9px] text-ash">
                <span className="inline-block h-1.5 w-1.5 bg-copper" />
                <span className="hidden sm:inline">DRAG ORBIT · CLICK CHIP TO PULSE</span>
                <span className="sm:hidden">DRAG · TAP PULSE</span>
              </span>
            </div>

            {/* Interactive Exploded Layer Selector Pill (Left HUD on sm+, compact horizontal strip on mobile) */}
            {exploded && (
              <div className="absolute left-2.5 top-9 z-20 flex flex-row overflow-hidden rounded-lg border border-hairline bg-carbon/95 font-mono text-[8.5px] sm:left-3 sm:top-10 sm:flex-col sm:rounded-none sm:text-[9px]">
                {(["lid", "die", "leadframe", "pcb"] as LayerId[]).map((id, idx) => {
                  const selected = activeLayer === id;
                  const meta = LAYER_SPECS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveLayer(id)}
                      className={`px-2 py-1 text-left tracking-[0.06em] transition-colors sm:py-1.5 sm:tracking-[0.08em] ${
                        idx > 0 ? "border-l border-hairline sm:border-l-0 sm:border-t" : ""
                      } ${
                        selected
                          ? "bg-copper/15 text-copper font-semibold"
                          : "text-ash hover:text-silkscreen"
                      }`}
                    >
                      <span className="sm:hidden">{meta.code}</span>
                      <span className="hidden sm:inline">
                        {meta.code} {"//"} {meta.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3D Hardware Assembly Stage */}
            <div className="chip-3d-scene flex h-full w-full items-center justify-center sm:pb-7">
              <div className="scale-[0.72] min-[400px]:scale-[0.8] sm:scale-[0.94] md:scale-100">
                <div
                  ref={worldRef}
                  className="chip-3d-world relative h-[248px] w-[248px]"
                  style={{
                    transform: `rotateX(${CAMERA_PRESETS.iso.pitch}deg) rotateZ(${CAMERA_PRESETS.iso.yaw}deg)`,
                  }}
                >
                  {/* Soft Diffused Studio Cast Shadow */}
                  <div
                    className="pointer-events-none absolute -inset-[6px] rounded-[42px]"
                    style={{
                      transform: `translateZ(${shadowZ}px)`,
                      background: "var(--cad-stage-shadow)",
                      filter: "blur(26px)",
                      transition: "transform 720ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />

                  {/* Smooth Rounded Live Inference Pulse Ring */}
                  {pulseActive && (
                    <div
                      key={pulseCount}
                      className="animate-inference-ripple pointer-events-none absolute left-[42px] top-[42px] h-[164px] w-[164px] rounded-[30px] border-2 border-litho"
                    />
                  )}

                  {/* ========================================================== */}
                  {/* LAYER 1: SMOOTH CNC-ROUNDED 6-LAYER SATIN CARRIER PCB      */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer absolute inset-0"
                    style={{
                      transform: `translateZ(${pcbZ}px)`,
                      transition: "transform 720ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    {TECH_PCB_SLICES.map((slice) => (
                      <div
                        key={`tpcb-${slice.z}`}
                        className="absolute inset-0 rounded-[34px]"
                        style={{
                          transform: `translateZ(${slice.z}px)`,
                          background: slice.bg,
                        }}
                      />
                    ))}

                    <div
                      className={`absolute inset-0 overflow-hidden rounded-[34px] border transition-colors ${
                        exploded && activeLayer === "pcb"
                          ? "border-copper"
                          : "border-white/14"
                      }`}
                      style={{
                        transform: "translateZ(1px)",
                        background:
                          "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.08) 0%, transparent 58%), linear-gradient(145deg, #212329 0%, #15161B 58%, #0E0F13 100%)",
                        boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14)",
                      }}
                    >
                      <svg viewBox="0 0 248 248" className="h-full w-full" aria-hidden="true">
                        {/* Minimal, Clean Length-Matched Signal Rails */}
                        <g fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1.3" strokeLinecap="round">
                          <path d="M 52 104 H 28 Q 20 104 16 96" />
                          <path d="M 52 124 H 12" />
                          <path d="M 52 144 H 28 Q 20 144 16 152" />
                          <path d="M 196 104 H 220 Q 228 104 232 96" />
                          <path d="M 196 124 H 236" />
                          <path d="M 196 144 H 220 Q 228 144 232 152" />
                          <path d="M 104 52 V 16" />
                          <path d="M 124 52 V 12" />
                          <path d="M 144 52 V 16" />
                          <path d="M 104 196 V 232" />
                          <path d="M 124 196 V 236" />
                          <path d="M 144 196 V 232" />
                        </g>

                        {/* Calm Active Signal Pulses */}
                        <path
                          d="M 12 124 H 52"
                          fill="none"
                          stroke="#2997FF"
                          strokeWidth={pulseActive ? "2.4" : "1.5"}
                          strokeLinecap="round"
                          className="animate-signal-sweep"
                        />
                        <path
                          d="M 196 124 H 236"
                          fill="none"
                          stroke="#30D158"
                          strokeWidth={pulseActive ? "2.4" : "1.5"}
                          strokeLinecap="round"
                          className="animate-signal-fast"
                        />

                        {/* Subtle Satin Gold Alignment Fiducials */}
                        <circle cx="28" cy="28" r="3" fill="#0B0C0F" stroke="#C9B49A" strokeWidth="1.1" />
                        <circle cx="220" cy="220" r="3" fill="#0B0C0F" stroke="#C9B49A" strokeWidth="1.1" />
                        <rect
                          x="44"
                          y="44"
                          width="160"
                          height="160"
                          rx="26"
                          fill="none"
                          stroke="rgba(201,180,154,0.22)"
                          strokeWidth="0.9"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 2: REFINED BRUSHED-GOLD QFN-64 LEADFRAME RING        */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[46px] top-[46px] h-[156px] w-[156px]"
                    style={{
                      transform: `translateZ(${leadframeZ}px)`,
                      transition: "transform 720ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <svg viewBox="0 0 156 156" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="lead-gold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#F0E1CC" />
                          <stop offset="50%" stopColor="#C4A987" />
                          <stop offset="100%" stopColor="#7C6850" />
                        </linearGradient>
                      </defs>
                      <rect
                        x="34"
                        y="34"
                        width="88"
                        height="88"
                        rx="16"
                        fill="#18191E"
                        stroke={
                          exploded && activeLayer === "leadframe" ? "#2997FF" : "url(#lead-gold)"
                        }
                        strokeWidth={exploded && activeLayer === "leadframe" ? "1.6" : "1.1"}
                        opacity={exploded ? 0.95 : 0.25}
                      />
                      {Array.from({ length: 12 }, (_, i) => {
                        const pos = 28 + i * 9.1;
                        return (
                          <React.Fragment key={`lf-${i}`}>
                            <rect x={pos - 2} y="2" width="4" height="10" rx="1.4" fill="url(#lead-gold)" />
                            <rect x={pos - 2} y="144" width="4" height="10" rx="1.4" fill="url(#lead-gold)" />
                            <rect x="2" y={pos - 2} width="10" height="4" rx="1.4" fill="url(#lead-gold)" />
                            <rect x="144" y={pos - 2} width="10" height="4" rx="1.4" fill="url(#lead-gold)" />
                          </React.Fragment>
                        );
                      })}
                    </svg>
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 3: SERENE IRIDESCENT HARDWIRED SILICON DIE           */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[62px] top-[62px] h-[124px] w-[124px]"
                    style={{
                      transform: `translateZ(${dieZ}px)`,
                      opacity: exploded ? 1 : 0,
                      transition:
                        "transform 720ms cubic-bezier(0.16, 1, 0.3, 1), opacity 380ms ease",
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-[20px] bg-[#162030]"
                      style={{ transform: "translateZ(-3px)" }}
                    />
                    <div
                      className={`absolute inset-0 overflow-hidden rounded-[20px] border p-3 transition-colors ${
                        pulseActive || (exploded && activeLayer === "die")
                          ? "border-litho shadow-[0_0_32px_rgba(48,209,88,0.28)]"
                          : "border-white/25 shadow-[0_0_28px_rgba(41,151,255,0.22)]"
                      }`}
                      style={{
                        background:
                          "radial-gradient(circle at 30% 25%, rgba(41,151,255,0.36) 0%, rgba(16,24,38,0.95) 56%, #161518 100%)",
                      }}
                    >
                      <div className="grid h-full w-full grid-cols-2 gap-1.5">
                        {[0, 1, 2, 3].map((q) => (
                          <div
                            key={`tq-${q}`}
                            className="rounded-[10px] border border-white/15 transition-colors"
                            style={{
                              background: pulseActive
                                ? "linear-gradient(135deg, rgba(48,209,88,0.35) 0%, rgba(255,255,255,0.06) 100%)"
                                : q % 2 === 0
                                  ? "linear-gradient(135deg, rgba(41,151,255,0.28) 0%, rgba(255,255,255,0.04) 100%)"
                                  : "linear-gradient(135deg, rgba(201,180,154,0.22) 0%, rgba(255,255,255,0.03) 100%)",
                            }}
                          />
                        ))}
                      </div>
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[8px] font-medium tracking-[0.1em] text-white backdrop-blur-md">
                          0 MB VRAM
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 4: SEAMLESS CNC-ROUNDED TITANIUM MONOLITH LID        */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[49px] top-[49px] h-[150px] w-[150px]"
                    style={{
                      transform: `translateZ(${lidZ}px)`,
                      transition: "transform 780ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    {TECH_LID_SLICES.map((slice) => (
                      <div
                        key={`tlid-${slice.z}`}
                        className="absolute inset-0 rounded-[26px]"
                        style={{
                          transform: `translateZ(${slice.z}px)`,
                          background: slice.bg,
                        }}
                      />
                    ))}

                    <div
                      ref={sheenRef}
                      className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[26px] border transition-colors ${
                        pulseActive
                          ? "border-litho shadow-[0_0_28px_rgba(48,209,88,0.3)]"
                          : exploded && activeLayer === "lid"
                            ? "border-copper shadow-[0_0_24px_rgba(41,151,255,0.26)]"
                            : "border-white/22"
                      }`}
                      style={{
                        transform: "translateZ(17px)",
                        background:
                          "radial-gradient(circle at 34% 26%, rgba(255,255,255,0.22) 0%, transparent 62%), linear-gradient(135deg, #33353D 0%, #1F2127 48%, #121318 100%)",
                        boxShadow:
                          "inset 0 1px 1.5px rgba(255,255,255,0.3), inset 0 -1.5px 3px rgba(0,0,0,0.65)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="animate-studio-sheen pointer-events-none absolute inset-y-0 left-0 w-16"
                        style={{
                          background:
                            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.14) 50%, transparent 100%)",
                        }}
                      />
                      <div className="pointer-events-none absolute inset-[10px] rounded-[18px] border border-white/10" />

                      <svg
                        viewBox="0 0 64 64"
                        className="h-7 w-7 opacity-90"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M14 50V14L24 24"
                          stroke="#F5F5F7"
                          strokeWidth="4.8"
                          strokeLinecap="butt"
                          strokeLinejoin="miter"
                        />
                        <path
                          d="M50 14V50L40 40"
                          stroke="#F5F5F7"
                          strokeWidth="4.8"
                          strokeLinecap="butt"
                          strokeLinejoin="miter"
                        />
                        <path
                          d="M32 24.8V39.2M25.76 28.4L38.24 35.6M25.76 35.6L38.24 28.4"
                          stroke={pulseActive ? "#30D158" : "#C9B49A"}
                          strokeWidth="3.0"
                          strokeLinecap="butt"
                        />
                      </svg>

                      <span className="mt-3 font-display text-[13px] font-semibold tracking-[0.2em] text-[#F5F5F7]">
                        BASALTIUM
                      </span>
                      <span
                        className={`mt-1 font-mono text-[9.5px] font-medium tracking-[0.2em] transition-colors ${
                          pulseActive ? "text-litho" : "text-[#C9B49A]"
                        }`}
                      >
                        BSL-01
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive CAD Controls Bar — Static below canvas on mobile (zero overlap), overlay on sm+ */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-subtle/60 px-3 py-2.5 sm:absolute sm:inset-x-3 sm:bottom-3 sm:z-20 sm:border-t-0 sm:bg-transparent sm:p-0">
              <div className="inline-flex overflow-hidden rounded-full border border-hairline bg-carbon/95 shadow-xs">
                {(["iso", "top", "side"] as const).map((preset, idx) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-1.5 font-mono text-[10px] tracking-[0.06em] text-ash uppercase transition-colors hover:text-silkscreen ${
                      idx > 0 ? "border-l border-hairline" : ""
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAutoOrbit((prev) => !prev)}
                  aria-pressed={autoOrbit}
                  className={`border-l border-hairline px-2.5 py-1.5 font-mono text-[10px] tracking-[0.06em] uppercase transition-colors ${
                    autoOrbit ? "text-litho font-semibold" : "text-ash hover:text-silkscreen"
                  }`}
                >
                  {autoOrbit ? "AUTO ●" : "AUTO ○"}
                </button>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={fireInferencePulse}
                  className="rounded-full border border-litho/60 bg-carbon/95 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-litho transition-colors hover:bg-litho hover:text-obsidian"
                >
                  PULSE
                </button>
                <button
                  type="button"
                  onClick={handleToggleExplode}
                  aria-pressed={exploded}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] transition-colors ${
                    exploded
                      ? "border-copper bg-copper text-white"
                      : "border-copper bg-carbon/95 text-copper hover:bg-copper hover:text-white"
                  }`}
                >
                  {exploded ? "ASSEMBLE" : "EXPLODE"}
                </button>
              </div>
          </div>
          </div>
        ) : (
          <div className="aspect-[560/410] w-full p-2.5 sm:aspect-auto sm:h-[410px] sm:p-4">
            <svg
              viewBox="0 0 560 410"
              className="h-full w-full"
              role="img"
              aria-label="BSL-01 silicon die floorplan reticle with interactive bond pad ring and hardwired systolic weight array"
            >
              <defs>
                <pattern
                  id="void-hatch"
                  width="7"
                  height="7"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(-45)"
                >
                  <line x1="0" y1="0" x2="0" y2="7" stroke="var(--cad-void-hatch)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect
                x="8"
                y="8"
                width="544"
                height="394"
                fill="var(--cad-surface)"
                stroke="var(--cad-stroke)"
                strokeWidth="1"
              />

              <text
                x="20"
                y="25"
                fill="var(--cad-muted)"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fontSize="7.4"
                letterSpacing="1.2"
              >
                FLOORPLAN RETICLE // BSL-01 (DIE AREA: 18.4 MM²)
              </text>
              <text
                x="540"
                y="25"
                textAnchor="end"
                fill="var(--color-litho-ice)"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fontSize="7.4"
                letterSpacing="1"
              >
                METAL-6 HARDWIRED
              </text>

              <rect
                x="138"
                y="44"
                width="284"
                height="316"
                fill="var(--cad-panel)"
                stroke="var(--cad-stroke-strong)"
                strokeWidth="1.2"
              />
              <rect
                x="148"
                y="54"
                width="264"
                height="296"
                fill="none"
                stroke="var(--cad-stroke)"
                strokeWidth="0.9"
              />

              <g>
                {Array.from({ length: 16 }, (_, i) => {
                  const x = 160 + i * 16;
                  const topActive = activeCalloutId === "vcc-rail";
                  return (
                    <React.Fragment key={`pad-tb-${i}`}>
                      <rect
                        x={x}
                        y="46"
                        width="7"
                        height="6"
                        fill={topActive ? "var(--color-copper-trace)" : "var(--cad-stroke-strong)"}
                      />
                      <rect x={x} y="352" width="7" height="6" fill="var(--cad-stroke)" />
                    </React.Fragment>
                  );
                })}
                {Array.from({ length: 16 }, (_, i) => {
                  const y = 66 + i * 17;
                  const leftActive = activeCalloutId === "spi-i2c" && i >= 2 && i <= 10;
                  const rightActive = activeCalloutId === "sub-ms-io" && i >= 2 && i <= 11;
                  return (
                    <React.Fragment key={`pad-lr-${i}`}>
                      <rect
                        x="140"
                        y={y}
                        width="6"
                        height="7"
                        fill={leftActive ? "var(--color-litho-ice)" : "var(--cad-stroke-strong)"}
                      />
                      <rect
                        x="414"
                        y={y}
                        width="6"
                        height="7"
                        fill={rightActive ? "var(--color-litho-ice)" : "var(--cad-stroke-strong)"}
                      />
                    </React.Fragment>
                  );
                })}
              </g>

              {/* VCC */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect VCC power rail and on-die PMU"
                onMouseEnter={() => setActiveCalloutId("vcc-rail")}
                onFocus={() => setActiveCalloutId("vcc-rail")}
                onClick={() => setActiveCalloutId("vcc-rail")}
                className="cursor-pointer outline-none"
              >
                <rect
                  x="156"
                  y="62"
                  width="248"
                  height="32"
                  fill={activeCalloutId === "vcc-rail" ? "var(--cad-copper-fill)" : "var(--cad-subpanel)"}
                  stroke={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-stroke)"}
                  strokeWidth={activeCalloutId === "vcc-rail" ? "1.4" : "0.9"}
                />
                {Array.from({ length: 12 }, (_, i) => (
                  <rect
                    key={`ldo-${i}`}
                    x={163 + i * 20}
                    y="68"
                    width="13"
                    height="20"
                    fill="var(--cad-surface)"
                    stroke={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-stroke)"}
                    strokeWidth="0.7"
                  />
                ))}
                <text
                  x="280"
                  y="81"
                  textAnchor="middle"
                  fill={activeCalloutId === "vcc-rail" ? "var(--cad-ink)" : "var(--cad-muted)"}
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fontSize="7.2"
                  fontWeight="600"
                  letterSpacing="1"
                >
                  ON-DIE LDO // 0.8V CORE POWER GRID
                </text>
              </g>

              {/* SPI/I2C */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect SPI and I2C host control logic"
                onMouseEnter={() => setActiveCalloutId("spi-i2c")}
                onFocus={() => setActiveCalloutId("spi-i2c")}
                onClick={() => setActiveCalloutId("spi-i2c")}
                className="cursor-pointer outline-none"
              >
                <rect
                  x="156"
                  y="102"
                  width="40"
                  height="182"
                  fill={activeCalloutId === "spi-i2c" ? "var(--cad-litho-fill)" : "var(--cad-subpanel)"}
                  stroke={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-stroke)"}
                  strokeWidth={activeCalloutId === "spi-i2c" ? "1.4" : "0.9"}
                />
                {[110, 140, 170, 200, 230, 256].map((y, idx) => (
                  <rect
                    key={`ctl-${y}`}
                    x="162"
                    y={y}
                    width="28"
                    height={idx === 5 ? 20 : 22}
                    fill="var(--cad-surface)"
                    stroke={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-stroke)"}
                    strokeWidth="0.7"
                  />
                ))}
                <text
                  x="176"
                  y="194"
                  textAnchor="middle"
                  fill={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-muted)"}
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fontSize="7"
                  letterSpacing="1"
                  transform="rotate(-90 176 194)"
                >
                  QSPI // I2C // JTAG TAP
                </text>
              </g>

              {/* HARDWIRED WEIGHT MATRIX */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Hardwired Weight Matrix systolic array"
                onMouseEnter={() => setActiveCalloutId("weight-matrix")}
                onFocus={() => setActiveCalloutId("weight-matrix")}
                onClick={() => setActiveCalloutId("weight-matrix")}
                className="cursor-pointer outline-none"
              >
                <rect
                  x="204"
                  y="102"
                  width="152"
                  height="182"
                  fill={activeCalloutId === "weight-matrix" ? "var(--cad-copper-fill)" : "var(--cad-subpanel)"}
                  stroke={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-stroke-strong)"}
                  strokeWidth={activeCalloutId === "weight-matrix" ? "1.5" : "1"}
                />

                {[0, 1].map((qRow) =>
                  [0, 1].map((qCol) => {
                    const bx = 211 + qCol * 71;
                    const by = 110 + qRow * 84;
                    return (
                      <g key={`quad-${qRow}-${qCol}`}>
                        <rect
                          x={bx}
                          y={by}
                          width="67"
                          height="78"
                          fill="var(--cad-surface)"
                          stroke={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-stroke)"}
                          strokeWidth="0.7"
                        />
                        {Array.from({ length: 20 }, (_, cellIdx) => {
                          const c = cellIdx % 4;
                          const r = Math.floor(cellIdx / 4);
                          const isAccentCell = (cellIdx + qRow + qCol) % 7 === 0;
                          return (
                            <rect
                              key={`c-${cellIdx}`}
                              x={bx + 4 + c * 15.2}
                              y={by + 5 + r * 14.2}
                              width="12.5"
                              height="11"
                              fill={isAccentCell ? "var(--cad-copper-fill)" : "var(--cad-panel)"}
                              stroke={
                                activeCalloutId === "weight-matrix" && isAccentCell
                                  ? "var(--color-copper-trace)"
                                  : "var(--cad-stroke)"
                              }
                              strokeWidth="0.65"
                              className={isAccentCell ? "animate-reticle-breathe" : undefined}
                            />
                          );
                        })}
                      </g>
                    );
                  })
                )}

                <line x1="280" y1="106" x2="280" y2="280" stroke="var(--color-copper-trace)" strokeWidth="0.9" opacity="0.7" />
                <line x1="208" y1="191" x2="352" y2="191" stroke="var(--color-litho-ice)" strokeWidth="0.8" opacity="0.6" />
                <circle cx="280" cy="191" r="3" fill="var(--cad-surface)" stroke="var(--color-copper-trace)" strokeWidth="1" />
              </g>

              {/* SUB-MS IO */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Sub-millisecond LVDS IO bank"
                onMouseEnter={() => setActiveCalloutId("sub-ms-io")}
                onFocus={() => setActiveCalloutId("sub-ms-io")}
                onClick={() => setActiveCalloutId("sub-ms-io")}
                className="cursor-pointer outline-none"
              >
                <rect
                  x="364"
                  y="102"
                  width="40"
                  height="182"
                  fill={activeCalloutId === "sub-ms-io" ? "var(--cad-litho-fill)" : "var(--cad-subpanel)"}
                  stroke={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-stroke)"}
                  strokeWidth={activeCalloutId === "sub-ms-io" ? "1.4" : "0.9"}
                />
                {Array.from({ length: 8 }, (_, idx) => (
                  <g key={`serdes-${idx}`}>
                    <rect
                      x="370"
                      y={110 + idx * 21}
                      width="28"
                      height="15"
                      fill="var(--cad-surface)"
                      stroke={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-stroke)"}
                      strokeWidth="0.7"
                    />
                    <line
                      x1="356"
                      y1={117.5 + idx * 21}
                      x2="370"
                      y2={117.5 + idx * 21}
                      stroke="var(--color-litho-ice)"
                      strokeWidth="0.8"
                      opacity={activeCalloutId === "sub-ms-io" ? "0.9" : "0.4"}
                    />
                  </g>
                ))}
                <text
                  x="384"
                  y="194"
                  textAnchor="middle"
                  fill={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-muted)"}
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fontSize="7"
                  letterSpacing="1"
                  transform="rotate(90 384 194)"
                >
                  LVDS // SUB-MS IO
                </text>
              </g>

              {/* OMITTED DRAM PHY */}
              <g>
                <rect
                  x="156"
                  y="294"
                  width="248"
                  height="48"
                  fill="url(#void-hatch)"
                  stroke="var(--color-thermal-red)"
                  strokeWidth="0.9"
                  strokeDasharray="3 2"
                />
                <rect
                  x="180"
                  y="305"
                  width="200"
                  height="26"
                  fill="var(--cad-void-bg)"
                  stroke="var(--color-thermal-red)"
                  strokeWidth="0.7"
                />
                <text
                  x="280"
                  y="316"
                  textAnchor="middle"
                  fill="var(--color-thermal-red)"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fontSize="7.6"
                  fontWeight="600"
                  letterSpacing="0.9"
                >
                  EXT_DRAM_PHY : OMITTED (0 MB VRAM)
                </text>
                <text
                  x="280"
                  y="326.5"
                  textAnchor="middle"
                  fill="var(--cad-muted)"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fontSize="6.5"
                  letterSpacing="0.7"
                >
                  0 MM² MEMORY CONTROLLER // ZERO OFF-DIE WEIGHT FETCH
                </text>
              </g>

              {/* SWISS LEADERS */}
              <g onClick={() => setActiveCalloutId("vcc-rail")} className="cursor-pointer">
                <polyline
                  points="178,76 118,76 106,64 20,64"
                  fill="none"
                  stroke={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-stroke-strong)"}
                  strokeWidth={activeCalloutId === "vcc-rail" ? "1.2" : "0.8"}
                />
                <circle
                  cx="178"
                  cy="76"
                  r="2.4"
                  fill={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-muted)"}
                />
                <text x="20" y="58" fill={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-ink)"} fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.8" fontWeight="600">
                  03 // VCC RAIL
                </text>
                <text x="20" y="75" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.5">
                  0.8V CORE · &lt;2.5W
                </text>
              </g>

              <g onClick={() => setActiveCalloutId("spi-i2c")} className="cursor-pointer">
                <polyline
                  points="158,186 116,186 102,200 20,200"
                  fill="none"
                  stroke={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-stroke-strong)"}
                  strokeWidth={activeCalloutId === "spi-i2c" ? "1.2" : "0.8"}
                />
                <circle
                  cx="158"
                  cy="186"
                  r="2.4"
                  fill={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-muted)"}
                />
                <text x="20" y="194" fill={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-ink)"} fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.8" fontWeight="600">
                  04 // SPI/I2C
                </text>
                <text x="20" y="211" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.5">
                  PINS 09–16 · CTL
                </text>
              </g>

              <g onClick={() => setActiveCalloutId("weight-matrix")} className="cursor-pointer">
                <polyline
                  points="344,132 436,132 452,116 540,116"
                  fill="none"
                  stroke={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-stroke-strong)"}
                  strokeWidth={activeCalloutId === "weight-matrix" ? "1.2" : "0.8"}
                />
                <circle
                  cx="344"
                  cy="132"
                  r="2.4"
                  fill={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-muted)"}
                />
                <text x="540" y="110" textAnchor="end" fill={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-ink)"} fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.6" fontWeight="600">
                  01 // WEIGHT MATRIX
                </text>
                <text x="540" y="127" textAnchor="end" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.5">
                  FUSED METAL-LAYER MAC
                </text>
              </g>

              <g onClick={() => setActiveCalloutId("sub-ms-io")} className="cursor-pointer">
                <polyline
                  points="402,226 442,226 456,240 540,240"
                  fill="none"
                  stroke={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-stroke-strong)"}
                  strokeWidth={activeCalloutId === "sub-ms-io" ? "1.2" : "0.8"}
                />
                <circle
                  cx="402"
                  cy="226"
                  r="2.4"
                  fill={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-muted)"}
                />
                <text x="540" y="234" textAnchor="end" fill={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-ink)"} fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.6" fontWeight="600">
                  02 // SUB-MS IO
                </text>
                <text x="540" y="251" textAnchor="end" fill="var(--cad-muted)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.5">
                  PINS 25–40 · LVDS
                </text>
              </g>

              <text
                x="280"
                y="388"
                textAnchor="middle"
                fill="var(--cad-faint)"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fontSize="7"
                letterSpacing="1.1"
              >
                SELECT FLOORPLAN REGION OR MARGIN LEADER TO INSPECT SUBSYSTEM
              </text>
            </svg>
          </div>
        )}
      </div>

      {/* Bottom Interactive Pinout / Live 3D Telemetry Bar (Fixed Min-Height -> Zero CLS) */}
      <div className="border-t border-hairline bg-carbon">
        {mode === "schematic" ? (
          <div>
            <div className="grid grid-cols-2 border-b border-hairline sm:grid-cols-4">
              {BSL01_CALLOUTS.map((callout) => {
                const isSelected = callout.id === activeCallout.id;
                return (
                  <button
                    key={callout.id}
                    type="button"
                    onClick={() => setActiveCalloutId(callout.id)}
                    className={`border-r border-b sm:border-b-0 last:border-r-0 border-hairline px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.08em] transition-colors ${
                      isSelected
                        ? "bg-obsidian text-copper font-semibold"
                        : "bg-carbon text-ash hover:text-silkscreen"
                    }`}
                  >
                    <span className="block text-[9px] text-ash/70">{callout.code}</span>
                    <span className="truncate block">{callout.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="min-h-[92px] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-silkscreen">
                  {activeCallout.label}{" "}
                  <span className="text-copper">{"//"} {activeCallout.pinRange}</span>
                </span>
                <span className="font-mono text-[10px] tracking-[0.08em] text-litho">
                  {activeCallout.spec}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ash">
                {activeCallout.summary}
              </p>
            </div>
          </div>
        ) : inspectedLayer ? (
          <div className="min-h-[92px] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-silkscreen">
                <span className="text-copper">{inspectedLayer.code} {"//"}</span>{" "}
                {inspectedLayer.name}
              </span>
              <span className="font-mono text-[10px] tracking-[0.08em] text-litho">
                {inspectedLayer.spec}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ash">
              {inspectedLayer.detail}
            </p>
          </div>
        ) : (
          <div className="grid min-h-[84px] grid-cols-3 divide-x divide-hairline sm:min-h-[92px]">
            <div className="flex flex-col justify-center px-2.5 py-3 sm:px-3.5">
              <span className="truncate font-mono text-[9px] tracking-[0.06em] text-ash sm:text-[10px] sm:tracking-[0.1em]">
                CYCLE #{String(pulseCount).padStart(3, "0")}
              </span>
              <span className="mt-1 font-mono text-xs font-semibold text-copper sm:text-sm">
                {measuredLatency}
              </span>
              <span className="mt-0.5 truncate font-mono text-[9px] text-ash/75 sm:text-[10px]">
                {pulseActive ? "PULSE ACTIVE" : "Tap chip"}
              </span>
            </div>
            <div className="flex flex-col justify-center px-2.5 py-3 sm:px-3.5">
              <span className="truncate font-mono text-[9px] tracking-[0.06em] text-ash sm:text-[10px] sm:tracking-[0.1em]">
                EXT MEMORY
              </span>
              <span className="mt-1 font-mono text-xs font-semibold text-litho sm:text-sm">
                0 MB VRAM
              </span>
              <span className="mt-0.5 truncate font-mono text-[9px] text-ash/75 sm:text-[10px]">
                0 B off-die
              </span>
            </div>
            <div className="flex flex-col justify-center px-2.5 py-3 sm:px-3.5">
              <span className="truncate font-mono text-[9px] tracking-[0.06em] text-ash sm:text-[10px] sm:tracking-[0.1em]">
                THERMAL
              </span>
              <span className="mt-1 font-mono text-xs font-semibold text-silkscreen sm:text-sm">
                1.42 W
              </span>
              <span className="mt-0.5 truncate font-mono text-[9px] text-ash/75 sm:text-[10px]">
                38.4°C passive
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
