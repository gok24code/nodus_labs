"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { KLAST_CALLOUTS } from "@/lib/data";
import { CornerMarkers } from "./BrandMark";

type VisualizerMode = "model3d" | "schematic";
type LayerId = "lid" | "die" | "leadframe" | "pcb";

const DATAMATRIX_CELLS = [
  1, 0, 1, 0, 1, 0, 1,
  1, 1, 0, 1, 0, 1, 0,
  1, 0, 1, 1, 0, 0, 1,
  1, 1, 1, 0, 1, 1, 0,
  1, 0, 0, 1, 1, 0, 1,
  1, 1, 0, 1, 0, 1, 0,
  1, 1, 1, 1, 1, 1, 1,
];

const CAMERA_PRESETS = {
  iso: { pitch: 55, yaw: -34 },
  top: { pitch: 6, yaw: 0 },
  side: { pitch: 74, yaw: -16 },
};

const LAYER_SPECS: Record<
  LayerId,
  { code: string; name: string; spec: string; detail: string }
> = {
  lid: {
    code: "L4",
    name: "MOLDED EPOXY LID",
    spec: "EMC-9000 MATTE // LASER ETCHED",
    detail:
      "Low-stress thermal epoxy encapsulation with chamfered Pin-1 index and flush nickel-copper heat conduction path.",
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
      "64 brushed-ENIG perimeter contacts with central thermal ground paddle and 25-via solder heat sink array.",
  },
  pcb: {
    code: "L1",
    name: "6-LAYER CARRIER PCB",
    spec: "1.60 MM TG170 // 100Ω DIFF",
    detail:
      "Matte-black HDI substrate with length-matched serpentine LVDS lanes, 0402 decoupling passives, and ground via fence.",
  },
};

const PCB_EDGE_TEXTURE =
  "repeating-linear-gradient(to bottom, #15171C 0px, #15171C 1.5px, #B46A34 1.5px, #B46A34 2.4px, #101216 2.4px, #101216 4px)";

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
        const angle = Math.round(135 + finalYaw * 0.55);
        const shiftX = Math.round(50 + p.hoverOffsetX * 3.5);
        const shiftY = Math.round(45 - p.hoverOffsetY * 3.5);
        sheenRef.current.style.background = `radial-gradient(circle at ${shiftX}% ${shiftY}%, rgba(255,255,255,0.12) 0%, transparent 56%), linear-gradient(${angle}deg, #22262F 0%, #12151B 48%, #090B0F 100%)`;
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
    KLAST_CALLOUTS.find((c) => c.id === activeCalloutId) ?? KLAST_CALLOUTS[0];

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
    event.currentTarget.setPointerCapture(event.pointerId);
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
    p.targetPitch = Math.max(4, Math.min(78, p.targetPitch - dy * 0.38));
    p.velYaw = -dx * 0.32;
    p.velPitch = -dy * 0.2;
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
    <div className="relative border border-hairline bg-carbon">
      <CornerMarkers />

      {/* Top Instrument Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-obsidian/80 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-ash">
          <span className="inline-block h-1.5 w-1.5 bg-litho animate-status-blink" />
          <span className="text-silkscreen font-medium">U1: KLAST-E1</span>
          <span className="hidden sm:inline text-ash/60">{"// INTERACTIVE 3D"}</span>
        </div>

        {/* Crisp Segmented Toggle */}
        <div
          role="tablist"
          aria-label="Klast-E1 die view mode"
          className="inline-flex border border-hairline bg-obsidian"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "model3d"}
            onClick={() => setMode("model3d")}
            className={`px-2.5 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] transition-colors ${
              mode === "model3d"
                ? "bg-copper text-white font-semibold"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            3D MODEL
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "schematic"}
            onClick={() => setMode("schematic")}
            className={`border-l border-hairline px-2.5 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] transition-colors ${
              mode === "schematic"
                ? "bg-copper text-white font-semibold"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            SCHEMATIC / PINOUT
          </button>
        </div>
      </div>

      {/* Fixed Height CAD Viewport — Zero CLS across modes */}
      <div className="relative bg-[var(--cad-surface)] bg-cad-dot">
        {mode === "model3d" ? (
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`chip-stage-glow relative h-[350px] sm:h-[400px] w-full overflow-hidden select-none touch-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            aria-label="Interactive 3D hardware model of Klast-E1 silicon package. Move cursor to tilt, drag to rotate 360 degrees, or click to fire a live inference pulse."
          >
            {/* Top CAD HUD Telemetry Overlay */}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between font-mono text-[9.5px] tracking-[0.1em] text-ash">
              <span ref={telemetryRef}>TILT 55° {"//"} SPIN -34°</span>
              <span className="inline-flex items-center gap-1.5 text-[9px] text-ash">
                <span className="inline-block h-1.5 w-1.5 bg-copper" />
                <span className="hidden sm:inline">DRAG ORBIT · CLICK CHIP TO PULSE</span>
                <span className="sm:hidden">DRAG · TAP PULSE</span>
              </span>
            </div>

            {/* Interactive Exploded Layer Selector Pill (Left HUD when Exploded) */}
            {exploded && (
              <div className="absolute left-3 top-10 z-20 flex flex-col border border-hairline bg-carbon/95 font-mono text-[9px]">
                {(["lid", "die", "leadframe", "pcb"] as LayerId[]).map((id, idx) => {
                  const selected = activeLayer === id;
                  const meta = LAYER_SPECS[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveLayer(id)}
                      className={`px-2 py-1.5 text-left tracking-[0.08em] transition-colors ${
                        idx > 0 ? "border-t border-hairline" : ""
                      } ${
                        selected
                          ? "bg-copper/15 text-copper font-semibold"
                          : "text-ash hover:text-silkscreen"
                      }`}
                    >
                      {meta.code} {"//"} {meta.name.split(" ")[0]}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3D Hardware Assembly Stage */}
            <div className="chip-3d-scene flex h-full w-full items-center justify-center pb-7">
              <div className="scale-[0.76] sm:scale-[0.94] md:scale-100">
                <div
                  ref={worldRef}
                  className="chip-3d-world relative h-[248px] w-[248px]"
                  style={{
                    transform: `rotateX(${CAMERA_PRESETS.iso.pitch}deg) rotateZ(${CAMERA_PRESETS.iso.yaw}deg)`,
                  }}
                >
                  {/* Soft Architectural Cast Shadow Plane */}
                  <div
                    className="pointer-events-none absolute inset-[6px]"
                    style={{
                      transform: `translateZ(${shadowZ}px)`,
                      background: "var(--cad-stage-shadow)",
                      filter: "blur(18px)",
                      transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />

                  {/* Live Inference Shockwave Ring (Fires on Click or PULSE Button) */}
                  {pulseActive && (
                    <div
                      key={pulseCount}
                      className="animate-inference-ripple pointer-events-none absolute left-[44px] top-[44px] h-[160px] w-[160px] border-2 border-litho"
                    />
                  )}

                  {/* ========================================================== */}
                  {/* LAYER 1: 6-LAYER MATTE-BLACK ENIG CARRIER PCB (12px thick) */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer absolute inset-0"
                    style={{
                      transform: `translateZ(${pcbZ}px)`,
                      transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <div
                      className={`absolute inset-0 border bg-[#0B0C0F] transition-colors ${
                        exploded && activeLayer === "pcb"
                          ? "border-copper"
                          : "border-[#2C313B]"
                      }`}
                    >
                      <svg viewBox="0 0 248 248" className="h-full w-full" aria-hidden="true">
                        <defs>
                          <pattern
                            id="pcb3d-hatch"
                            width="6"
                            height="6"
                            patternUnits="userSpaceOnUse"
                            patternTransform="rotate(45)"
                          >
                            <line x1="0" y1="0" x2="0" y2="6" stroke="#14171D" strokeWidth="1" />
                          </pattern>
                        </defs>
                        <rect width="248" height="248" fill="#0B0C0F" />
                        <rect x="6" y="6" width="236" height="236" fill="url(#pcb3d-hatch)" opacity="0.7" />

                        {/* Copper Pour & Length-Matched Differential Traces */}
                        <g fill="none" stroke="#1E232C" strokeWidth="1.3">
                          <path d="M 52 88 H 28 L 18 78 H 6" />
                          <path d="M 52 102 H 24 L 14 92 H 6" />
                          <path d="M 52 116 H 6" />
                          <path d="M 52 132 H 6" />
                          <path d="M 52 156 H 26 L 14 168 H 6" />
                          <path d="M 52 170 H 32 L 18 184 H 6" />

                          <path d="M 196 86 H 212 V 78 H 220 V 94 H 228 V 86 H 242" />
                          <path d="M 196 92 H 208 V 100 H 216 V 84 H 224 V 92 H 242" />
                          <path d="M 196 122 H 242" />
                          <path d="M 196 128 H 242" />
                          <path d="M 196 158 H 214 V 150 H 222 V 166 H 230 V 158 H 242" />
                          <path d="M 196 164 H 210 V 172 H 218 V 156 H 226 V 164 H 242" />

                          <path d="M 96 52 V 16" />
                          <path d="M 124 52 V 8" />
                          <path d="M 152 52 V 16" />
                          <path d="M 96 196 V 232" />
                          <path d="M 124 196 V 240" />
                          <path d="M 152 196 V 232" />
                        </g>

                        {/* Active Telemetry Traces — Surge brightly during Inference Pulse */}
                        <path
                          d="M 6 116 H 52"
                          fill="none"
                          stroke="#FF5C1A"
                          strokeWidth={pulseActive ? "2.4" : "1.5"}
                          className="animate-signal-sweep"
                        />
                        <path
                          d="M 196 122 H 242"
                          fill="none"
                          stroke="#1FF0D0"
                          strokeWidth={pulseActive ? "2.4" : "1.5"}
                          className="animate-signal-fast"
                        />
                        {pulseActive && (
                          <>
                            <path
                              d="M 196 86 H 212 V 78 H 220 V 94 H 228 V 86 H 242"
                              fill="none"
                              stroke="#1FF0D0"
                              strokeWidth="1.8"
                            />
                            <path
                              d="M 52 132 H 6"
                              fill="none"
                              stroke="#FF5C1A"
                              strokeWidth="1.8"
                            />
                          </>
                        )}

                        {/* Ground Stitching Via Fence */}
                        <g fill="#07080A" stroke="#474E5B" strokeWidth="0.9">
                          {[20, 42, 64, 184, 206, 228].map((x) => (
                            <React.Fragment key={`v-${x}`}>
                              <circle cx={x} cy="16" r="2.2" />
                              <circle cx={x} cy="232" r="2.2" />
                            </React.Fragment>
                          ))}
                          {[42, 64, 184, 206].map((y) => (
                            <React.Fragment key={`vy-${y}`}>
                              <circle cx="16" cy={y} r="2.2" />
                              <circle cx="232" cy={y} r="2.2" />
                            </React.Fragment>
                          ))}
                        </g>

                        {/* Gold Optical Fiducials */}
                        <circle cx="38" cy="38" r="5" fill="#07080A" stroke="#282C34" strokeWidth="0.8" />
                        <circle cx="38" cy="38" r="2.2" fill="#D98B48" />
                        <circle cx="210" cy="210" r="5" fill="#07080A" stroke="#282C34" strokeWidth="0.8" />
                        <circle cx="210" cy="210" r="2.2" fill="#D98B48" />

                        {/* Silkscreen Courtyard & Pin-1 Marker */}
                        <g stroke="#596170" strokeWidth="0.9" fill="none">
                          <path d="M 46 60 V 46 H 60" />
                          <path d="M 188 46 H 202 V 60" />
                          <path d="M 46 188 V 202 H 60" />
                          <path d="M 188 202 H 202 V 188" />
                        </g>
                        <polygon points="44,40 52,40 44,48" fill="#FF5C1A" />
                        <text
                          x="56"
                          y="41"
                          fill="#8E95A0"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="6.5"
                          letterSpacing="0.8"
                        >
                          U1 // PIN 1
                        </text>
                        <text
                          x="16"
                          y="222"
                          fill="#68707E"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="5.6"
                          letterSpacing="0.7"
                        >
                          NL-CARRIER-6L // ENIG
                        </text>
                      </svg>

                      {/* 3D Extruded 0402 SMD Decoupling Capacitors */}
                      {[
                        { left: 86, top: 24 },
                        { left: 144, top: 24 },
                        { left: 86, top: 214 },
                        { left: 144, top: 214 },
                      ].map((cap, idx) => (
                        <div
                          key={`smd-${idx}`}
                          className="absolute h-[8px] w-[18px]"
                          style={{
                            left: `${cap.left}px`,
                            top: `${cap.top}px`,
                            transform: "translateZ(3px)",
                            background:
                              "linear-gradient(90deg, #9AA1AF 0%, #9AA1AF 22%, #3A2C22 22%, #3A2C22 78%, #9AA1AF 78%, #9AA1AF 100%)",
                            boxShadow: "0 2px 3px rgba(0,0,0,0.8)",
                          }}
                        />
                      ))}
                    </div>

                    {/* PCB Bottom Face */}
                    <div
                      className="absolute inset-0 bg-[#07080A] border border-[#1E2128]"
                      style={{ transform: "translateZ(-12px)" }}
                    />

                    {/* PCB 4 Vertical Extruded Side Walls */}
                    <div
                      className="absolute left-0 top-full h-[12px] w-full origin-top border-x border-[#262A33]"
                      style={{ transform: "rotateX(-90deg)", background: PCB_EDGE_TEXTURE }}
                    />
                    <div
                      className="absolute left-0 bottom-full h-[12px] w-full origin-bottom border-x border-[#262A33]"
                      style={{ transform: "rotateX(90deg)", background: PCB_EDGE_TEXTURE }}
                    />
                    <div
                      className="absolute top-0 left-full h-full w-[12px] origin-left border-y border-[#262A33]"
                      style={{
                        transform: "rotateY(90deg)",
                        background:
                          "repeating-linear-gradient(to right, #15171C 0px, #15171C 1.5px, #B46A34 1.5px, #B46A34 2.4px, #101216 2.4px, #101216 4px)",
                      }}
                    />
                    <div
                      className="absolute top-0 right-full h-full w-[12px] origin-right border-y border-[#262A33]"
                      style={{
                        transform: "rotateY(-90deg)",
                        background:
                          "repeating-linear-gradient(to right, #15171C 0px, #15171C 1.5px, #B46A34 1.5px, #B46A34 2.4px, #101216 2.4px, #101216 4px)",
                      }}
                    />
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 2: QFN-64 BRUSHED-ENIG LEADFRAME & THERMAL PAD       */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[47px] top-[47px] h-[154px] w-[154px]"
                    style={{
                      transform: `translateZ(${leadframeZ}px)`,
                      transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <svg viewBox="0 0 154 154" className="h-full w-full" aria-hidden="true">
                      <defs>
                        <linearGradient id="lead-gold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#F0B56C" />
                          <stop offset="50%" stopColor="#C9823C" />
                          <stop offset="100%" stopColor="#7C4C22" />
                        </linearGradient>
                      </defs>
                      <rect
                        x="36"
                        y="36"
                        width="82"
                        height="82"
                        fill="#1E1712"
                        stroke={
                          exploded && activeLayer === "leadframe" ? "#FF5C1A" : "#C9823C"
                        }
                        strokeWidth={exploded && activeLayer === "leadframe" ? "1.6" : "1"}
                        opacity={exploded ? 0.95 : 0.2}
                      />
                      {Array.from({ length: 14 }, (_, i) => {
                        const pos = 18 + i * 9;
                        return (
                          <React.Fragment key={`lf-${i}`}>
                            <rect x={pos - 2.2} y="0" width="4.4" height="12" fill="url(#lead-gold)" />
                            <rect x={pos - 2.2} y="142" width="4.4" height="12" fill="url(#lead-gold)" />
                            <rect x="0" y={pos - 2.2} width="12" height="4.4" fill="url(#lead-gold)" />
                            <rect x="142" y={pos - 2.2} width="12" height="4.4" fill="url(#lead-gold)" />
                          </React.Fragment>
                        );
                      })}
                    </svg>
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 3: INTERNAL HARDWIRED SILICON DIE RETICLE            */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[68px] top-[68px] h-[112px] w-[112px]"
                    style={{
                      transform: `translateZ(${dieZ}px)`,
                      opacity: exploded ? 1 : 0,
                      transition:
                        "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
                    }}
                  >
                    <div
                      className={`absolute inset-0 border bg-[#0D131A] transition-colors ${
                        pulseActive || (exploded && activeLayer === "die")
                          ? "border-litho"
                          : "border-[#1FF0D0]/60"
                      }`}
                    >
                      <svg viewBox="0 0 112 112" className="h-full w-full" aria-hidden="true">
                        <rect width="112" height="112" fill="#0A0F16" />
                        <rect x="4" y="4" width="104" height="104" fill="none" stroke="#2A3648" strokeWidth="0.8" />
                        {[0, 1].map((qr) =>
                          [0, 1].map((qc) => (
                            <g key={`d3-${qr}-${qc}`}>
                              <rect
                                x={10 + qc * 48}
                                y={10 + qr * 36}
                                width="44"
                                height="32"
                                fill="#131922"
                                stroke={pulseActive ? "#1FF0D0" : "#FF5C1A"}
                                strokeWidth="0.8"
                              />
                              {Array.from({ length: 12 }, (_, ci) => (
                                <rect
                                  key={`dc-${ci}`}
                                  x={13 + qc * 48 + (ci % 4) * 10}
                                  y={13 + qr * 36 + Math.floor(ci / 4) * 9}
                                  width="7.5"
                                  height="6.5"
                                  fill={
                                    pulseActive
                                      ? "#1FF0D0"
                                      : (ci + qr) % 3 === 0
                                        ? "#3B1A0B"
                                        : "#0A0E15"
                                  }
                                  opacity={pulseActive ? 0.72 : 1}
                                  stroke={(ci + qc) % 2 === 0 ? "#FF5C1A" : "#1FF0D0"}
                                  strokeWidth="0.6"
                                />
                              ))}
                            </g>
                          ))
                        )}
                        <rect x="10" y="84" width="92" height="18" fill="#180D10" stroke="#FF4554" strokeWidth="0.7" strokeDasharray="2 2" />
                        <text x="56" y="95.5" textAnchor="middle" fill="#FF4554" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6" fontWeight="600">
                          0 MB EXT VRAM
                        </text>
                      </svg>
                    </div>
                    <div
                      className="absolute left-0 top-full h-[4px] w-full origin-top bg-[#2A384A]"
                      style={{ transform: "rotateX(-90deg)" }}
                    />
                    <div
                      className="absolute top-0 left-full h-full w-[4px] origin-left bg-[#1D2836]"
                      style={{ transform: "rotateY(90deg)" }}
                    />
                  </div>

                  {/* ========================================================== */}
                  {/* LAYER 4: 3D EXTRUDED MATTE-EPOXY IC PACKAGE BODY (15px)    */}
                  {/* ========================================================== */}
                  <div
                    className="chip-3d-layer pointer-events-none absolute left-[54px] top-[54px] h-[140px] w-[140px]"
                    style={{
                      transform: `translateZ(${lidZ}px)`,
                      transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {/* Package 4 Vertical Epoxy Side Walls */}
                    <div
                      className="absolute left-0 top-full h-[15px] w-full origin-top border-x border-[#262B36]"
                      style={{
                        transform: "rotateX(-90deg)",
                        background: "linear-gradient(180deg, #1E222B 0%, #0D0F14 100%)",
                      }}
                    />
                    <div
                      className="absolute left-0 bottom-full h-[15px] w-full origin-bottom border-x border-[#262B36]"
                      style={{
                        transform: "rotateX(90deg)",
                        background: "linear-gradient(0deg, #252A35 0%, #101319 100%)",
                      }}
                    />
                    <div
                      className="absolute top-0 left-full h-full w-[15px] origin-left border-y border-[#262B36]"
                      style={{
                        transform: "rotateY(90deg)",
                        background: "linear-gradient(90deg, #161920 0%, #0A0B0F 100%)",
                      }}
                    />
                    <div
                      className="absolute top-0 right-full h-full w-[15px] origin-right border-y border-[#262B36]"
                      style={{
                        transform: "rotateY(-90deg)",
                        background: "linear-gradient(270deg, #222731 0%, #0F1218 100%)",
                      }}
                    />

                    {/* Package Top Molded Epoxy Surface with Live Dynamic Specular Sheen */}
                    <div
                      ref={sheenRef}
                      className={`absolute inset-0 border transition-colors ${
                        pulseActive
                          ? "border-litho"
                          : exploded && activeLayer === "lid"
                            ? "border-copper"
                            : "border-[#383F4E]"
                      }`}
                      style={{
                        transform: "translateZ(15px)",
                        background:
                          "linear-gradient(135deg, #22262F 0%, #12151B 48%, #090B0F 100%)",
                      }}
                    >
                      <svg viewBox="0 0 140 140" className="h-full w-full" aria-hidden="true">
                        <polygon
                          points="15,5 135,5 135,135 5,135 5,15"
                          fill="none"
                          stroke={pulseActive ? "#1FF0D0" : "#262B36"}
                          strokeWidth="0.9"
                        />
                        <line x1="0" y1="13" x2="13" y2="0" stroke="#FF5C1A" strokeWidth="2.4" />
                        <circle cx="17" cy="17" r="3.4" fill="#08090B" stroke="#393F4A" strokeWidth="0.8" />
                        <circle cx="17" cy="17" r="1.4" fill={pulseActive ? "#1FF0D0" : "#FF5C1A"} />

                        {/* Laser-Etched Nodus Silicon Node Mark */}
                        <g transform="translate(15 36) scale(0.42)" opacity={pulseActive ? 1 : 0.82}>
                          <path
                            d="M14 50V14L25 25"
                            stroke="#E2E8F0"
                            strokeWidth="5.5"
                            strokeLinecap="butt"
                            strokeLinejoin="miter"
                            fill="none"
                          />
                          <path
                            d="M50 14V50L39 39"
                            stroke="#E2E8F0"
                            strokeWidth="5.5"
                            strokeLinecap="butt"
                            strokeLinejoin="miter"
                            fill="none"
                          />
                          <circle cx="32" cy="32" r="5" fill={pulseActive ? "#1FF0D0" : "#FF5C1A"} />
                        </g>

                        <text
                          x="48"
                          y="49"
                          fill="#F1F5F9"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="9.2"
                          fontWeight="600"
                          letterSpacing="1.2"
                        >
                          NODUS
                        </text>
                        <text
                          x="48"
                          y="61"
                          fill="#A3AAB7"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="7.5"
                          letterSpacing="0.9"
                        >
                          KL1-E01 // REV 1.0
                        </text>

                        <line x1="15" y1="74" x2="125" y2="74" stroke="#22262E" strokeWidth="0.8" />

                        <text
                          x="15"
                          y="89"
                          fill="#8E97A8"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="6.3"
                          letterSpacing="0.8"
                        >
                          HARDWIRED EDGE AI
                        </text>
                        <text
                          x="15"
                          y="100"
                          fill={pulseActive ? "#1FF0D0" : "#8E97A8"}
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="6.3"
                          letterSpacing="0.8"
                        >
                          0MB VRAM // 28LP
                        </text>
                        <text
                          x="15"
                          y="116"
                          fill="#636C7D"
                          fontFamily="var(--font-jetbrains-mono), monospace"
                          fontSize="5.8"
                          letterSpacing="0.7"
                        >
                          LOT 2648A-NL
                        </text>

                        <g transform="translate(99 98)" opacity="0.68">
                          {DATAMATRIX_CELLS.map((bit, idx) => {
                            if (!bit) return null;
                            return (
                              <rect
                                key={`dm-${idx}`}
                                x={(idx % 7) * 3.5}
                                y={Math.floor(idx / 7) * 3.5}
                                width="2.8"
                                height="2.8"
                                fill="#A3AAB7"
                              />
                            );
                          })}
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Interactive CAD Controls HUD */}
            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex border border-hairline bg-carbon/95">
                {(["iso", "top", "side"] as const).map((preset, idx) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2 py-1.5 font-mono text-[9.5px] tracking-[0.08em] text-ash uppercase transition-colors hover:text-silkscreen ${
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
                  className={`border-l border-hairline px-2 py-1.5 font-mono text-[9.5px] tracking-[0.08em] uppercase transition-colors ${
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
                  className="border border-litho/60 bg-carbon/95 px-2.5 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.08em] text-litho transition-colors hover:bg-litho hover:text-obsidian"
                >
                  PULSE
                </button>
                <button
                  type="button"
                  onClick={handleToggleExplode}
                  aria-pressed={exploded}
                  className={`border px-2.5 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.08em] transition-colors ${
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
          <div className="h-[350px] sm:h-[400px] w-full p-3 sm:p-4">
            <svg
              viewBox="0 0 560 410"
              className="h-full w-full"
              role="img"
              aria-label="Klast-E1 silicon die floorplan reticle with interactive bond pad ring and hardwired systolic weight array"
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
                fontFamily="var(--font-jetbrains-mono), monospace"
                fontSize="7.4"
                letterSpacing="1.2"
              >
                FLOORPLAN RETICLE // KL1-E01 (DIE AREA: 18.4 MM²)
              </text>
              <text
                x="540"
                y="25"
                textAnchor="end"
                fill="var(--color-litho-ice)"
                fontFamily="var(--font-jetbrains-mono), monospace"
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
                  fontFamily="var(--font-jetbrains-mono), monospace"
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
                  fontFamily="var(--font-jetbrains-mono), monospace"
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
                  fontFamily="var(--font-jetbrains-mono), monospace"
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
                  fontFamily="var(--font-jetbrains-mono), monospace"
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
                  fontFamily="var(--font-jetbrains-mono), monospace"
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
                <text x="20" y="58" fill={activeCalloutId === "vcc-rail" ? "var(--color-copper-trace)" : "var(--cad-ink)"} fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.8" fontWeight="600">
                  03 // VCC RAIL
                </text>
                <text x="20" y="75" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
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
                <text x="20" y="194" fill={activeCalloutId === "spi-i2c" ? "var(--color-litho-ice)" : "var(--cad-ink)"} fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.8" fontWeight="600">
                  04 // SPI/I2C
                </text>
                <text x="20" y="211" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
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
                <text x="540" y="110" textAnchor="end" fill={activeCalloutId === "weight-matrix" ? "var(--color-copper-trace)" : "var(--cad-ink)"} fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.6" fontWeight="600">
                  01 // WEIGHT MATRIX
                </text>
                <text x="540" y="127" textAnchor="end" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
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
                <text x="540" y="234" textAnchor="end" fill={activeCalloutId === "sub-ms-io" ? "var(--color-litho-ice)" : "var(--cad-ink)"} fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.6" fontWeight="600">
                  02 // SUB-MS IO
                </text>
                <text x="540" y="251" textAnchor="end" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
                  PINS 25–40 · LVDS
                </text>
              </g>

              <text
                x="280"
                y="388"
                textAnchor="middle"
                fill="var(--cad-faint)"
                fontFamily="var(--font-jetbrains-mono), monospace"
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
              {KLAST_CALLOUTS.map((callout) => {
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
          <div className="grid min-h-[92px] grid-cols-3 divide-x divide-hairline">
            <div className="flex flex-col justify-center px-3.5 py-3">
              <span className="font-mono text-[10px] tracking-[0.1em] text-ash">
                CYCLE #{String(pulseCount).padStart(3, "0")}
              </span>
              <span className="mt-1 font-mono text-xs sm:text-sm font-semibold text-copper">
                {measuredLatency}
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-ash/75">
                {pulseActive ? "PULSE ACTIVE" : "Click chip to fire"}
              </span>
            </div>
            <div className="flex flex-col justify-center px-3.5 py-3">
              <span className="font-mono text-[10px] tracking-[0.1em] text-ash">
                EXT MEMORY
              </span>
              <span className="mt-1 font-mono text-xs sm:text-sm font-semibold text-litho">
                0 MB VRAM
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-ash/75">
                0 B off-die fetch
              </span>
            </div>
            <div className="flex flex-col justify-center px-3.5 py-3">
              <span className="font-mono text-[10px] tracking-[0.1em] text-ash">
                THERMAL
              </span>
              <span className="mt-1 font-mono text-xs sm:text-sm font-semibold text-silkscreen">
                1.42 W
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-ash/75">
                Passive // 38.4°C
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
