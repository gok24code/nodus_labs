"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * Smooth multi-slice thickness layers create seamless CNC-milled rounded 3D edges
 * with zero boxy corner seams — giving a tactile, heavy Apple hardware feel.
 */
const PACKAGE_SLICES = [
  { z: 0, bg: "#141519" },
  { z: 2.5, bg: "#191A1F" },
  { z: 5, bg: "#202127" },
  { z: 7.5, bg: "#272930" },
  { z: 10, bg: "#2F3139" },
  { z: 12.5, bg: "#373A43" },
  { z: 15, bg: "#3E414B" },
  { z: 17.5, bg: "#2F323A" },
];

const BASE_SLICES = [
  { z: -9, bg: "#0E0F12" },
  { z: -6.5, bg: "#15161B" },
  { z: -4, bg: "#26231F" },
  { z: -1.8, bg: "#9E8B74" }, // Subtle recessed satin-titanium bevel ring
  { z: 0, bg: "#1D1E23" },
];

export function BasaltiumShowcase() {
  const [view, setView] = useState<"assembled" | "inside">("assembled");
  const [isDragging, setIsDragging] = useState(false);

  const worldRef = useRef<HTMLDivElement | null>(null);
  const lidSheenRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  // Calm, high-mass damped studio physics
  const physicsRef = useRef({
    pitch: 46,
    yaw: -22,
    targetPitch: 46,
    targetYaw: -22,
    velYaw: 0,
    velPitch: 0,
    hoverX: 0,
    hoverY: 0,
    targetHoverX: 0,
    targetHoverY: 0,
    dragging: false,
    hovering: false,
    lastX: 0,
    lastY: 0,
    phase: 0,
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;

    const tick = () => {
      const p = physicsRef.current;

      if (!p.dragging) {
        if (!prefersReduced) {
          p.phase += 0.0065;
        }
        if (Math.abs(p.velYaw) > 0.004 || Math.abs(p.velPitch) > 0.004) {
          p.targetYaw += p.velYaw;
          p.targetPitch = Math.max(16, Math.min(64, p.targetPitch + p.velPitch));
          p.velYaw *= 0.945;
          p.velPitch *= 0.925;
        }
      }

      // Silky, serene damping (feels like a solid milled hardware object floating in a studio)
      p.pitch += (p.targetPitch - p.pitch) * 0.055;
      p.yaw += (p.targetYaw - p.yaw) * 0.055;
      p.hoverX += (p.targetHoverX - p.hoverX) * 0.055;
      p.hoverY += (p.targetHoverY - p.hoverY) * 0.055;

      const gentleBreathYaw =
        prefersReduced || p.hovering || p.dragging ? 0 : Math.sin(p.phase) * 4.5;
      const gentleBreathPitch =
        prefersReduced || p.hovering || p.dragging ? 0 : Math.cos(p.phase * 0.75) * 1.6;
      const gentleFloatZ =
        prefersReduced || p.dragging ? 0 : Math.sin(p.phase * 1.1) * 2.5;

      const finalPitch = Math.max(14, Math.min(66, p.pitch + p.hoverY + gentleBreathPitch));
      const finalYaw = p.yaw + p.hoverX + gentleBreathYaw;

      if (worldRef.current) {
        worldRef.current.style.transform = `translateY(${(-gentleFloatZ).toFixed(
          2
        )}px) rotateX(${finalPitch.toFixed(2)}deg) rotateZ(${finalYaw.toFixed(2)}deg)`;
      }

      if (lidSheenRef.current) {
        const angle = Math.round(135 + finalYaw * 0.4);
        const lightX = Math.round(32 + p.hoverX * 2.0);
        const lightY = Math.round(24 - p.hoverY * 2.0);
        lidSheenRef.current.style.background = `
          radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 34%, transparent 65%),
          radial-gradient(circle at ${100 - lightX}% ${100 - lightY}%, rgba(201,180,154,0.1) 0%, transparent 55%),
          linear-gradient(${angle}deg, #32343B 0%, #202228 45%, #131418 100%)
        `;
      }

      if (shadowRef.current) {
        const shiftX = -p.hoverX * 0.5;
        const shiftY = p.hoverY * 0.4;
        shadowRef.current.style.transform = `translate3d(${shiftX.toFixed(
          1
        )}px, ${shiftY.toFixed(1)}px, -28px)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (p.dragging) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    p.hovering = true;
    p.targetHoverX = nx * 16;
    p.targetHoverY = -ny * 10;
  };

  const handleMouseLeave = () => {
    const p = physicsRef.current;
    p.hovering = false;
    p.targetHoverX = 0;
    p.targetHoverY = 0;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    if (event.pointerType !== "touch") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const p = physicsRef.current;
    p.dragging = true;
    p.velYaw = 0;
    p.velPitch = 0;
    p.lastX = event.clientX;
    p.lastY = event.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const dx = event.clientX - p.lastX;
    const dy = event.clientY - p.lastY;
    p.lastX = event.clientX;
    p.lastY = event.clientY;

    p.targetYaw -= dx * 0.38;
    p.velYaw = -dx * 0.18;
    if (event.pointerType !== "touch") {
      p.targetPitch = Math.max(18, Math.min(64, p.targetPitch - dy * 0.26));
      p.velPitch = -dy * 0.12;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    p.dragging = false;
    setIsDragging(false);
  };

  const toggleView = (next: "assembled" | "inside") => {
    setView(next);
    const p = physicsRef.current;
    p.targetPitch = next === "inside" ? 54 : 46;
    p.targetYaw = next === "inside" ? -30 : -22;
  };

  const isInside = view === "inside";

  // Smooth calm layer separation
  const baseZ = isInside ? -20 : 0;
  const dieZ = isInside ? 14 : 6;
  const lidZ = isInside ? 70 : 4;

  return (
    <div className="soft-card relative overflow-hidden rounded-2xl bg-subtle/70 p-4 sm:p-6">
      {/* Quiet Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-silkscreen">Basaltium</span>
          <span className="font-mono text-xs text-ash">BSL-01</span>
        </div>

        <div
          role="tablist"
          aria-label="Basaltium BSL-01 studio view"
          className="inline-flex rounded-lg border border-hairline bg-carbon p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isInside}
            onClick={() => toggleView("assembled")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:py-1 ${
              !isInside
                ? "bg-silkscreen text-obsidian"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            Exterior
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isInside}
            onClick={() => toggleView("inside")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:py-1 ${
              isInside
                ? "bg-silkscreen text-obsidian"
                : "text-ash hover:text-silkscreen"
            }`}
          >
            Inside BSL-01
          </button>
        </div>
      </div>

      {/* Serene Apple Photography Studio 3D Stage */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Interactive smooth 3D studio render of Basaltium BSL-01. Drag gently to rotate or switch to Inside BSL-01 to view the silicon core."
        className={`relative my-2.5 flex h-[280px] w-full items-center justify-center overflow-hidden rounded-[22px] select-none touch-pan-y sm:my-3 sm:h-[370px] sm:rounded-[26px] md:h-[390px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 44%, var(--studio-glow-secondary) 0%, transparent 62%), radial-gradient(circle at 52% 52%, var(--studio-glow-primary) 0%, transparent 72%)",
        }}
      >
        {/* Warm Diffused Softbox Top Light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 -top-6 h-32 rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.75) 0%, transparent 72%)",
          }}
        />

        <div className="chip-3d-scene flex h-full w-full items-center justify-center">
          <div className="scale-[0.74] min-[400px]:scale-[0.84] sm:scale-[1.02] md:scale-[1.06]">
            <div
              ref={worldRef}
              className="chip-3d-world relative h-[228px] w-[228px]"
              style={{
                transform: "rotateX(46deg) rotateZ(-22deg)",
              }}
            >
              {/* Soft Diffused Studio Ambient Shadow */}
              <div
                ref={shadowRef}
                className="pointer-events-none absolute -inset-[10px] rounded-[46px]"
                style={{
                  transform: "translateZ(-28px)",
                  background: "var(--cad-stage-shadow)",
                  filter: "blur(30px)",
                  transition: "opacity 700ms cubic-bezier(0.16, 1, 0.3, 1)",
                  opacity: isInside ? 0.45 : 0.72,
                }}
              />
              {/* Crisp Grounded Contact Ambient Occlusion */}
              <div
                className="pointer-events-none absolute inset-[12px] rounded-[34px]"
                style={{
                  transform: `translateZ(${isInside ? -30 : -14}px)`,
                  background: "rgba(0, 0, 0, 0.34)",
                  filter: "blur(14px)",
                  transition: "transform 800ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />

              {/* ================================================================= */}
              {/* LAYER 1: SMOOTH CNC-ROUNDED CERAMIC & SATIN-TITANIUM BASE PLINTH  */}
              {/* ================================================================= */}
              <div
                className="chip-3d-layer absolute inset-0"
                style={{
                  transform: `translateZ(${baseZ}px)`,
                  transition: "transform 850ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {BASE_SLICES.map((slice) => (
                  <div
                    key={`base-${slice.z}`}
                    className="absolute inset-0 rounded-[36px]"
                    style={{
                      transform: `translateZ(${slice.z}px)`,
                      background: slice.bg,
                    }}
                  />
                ))}

                {/* Clean Satin Interposer Top Surface (Zero Wireframe Clutter) */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[36px] border border-white/12"
                  style={{
                    transform: "translateZ(1px)",
                    background:
                      "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.08) 0%, transparent 60%), linear-gradient(145deg, #22242A 0%, #16171C 58%, #0E0F13 100%)",
                    boxShadow: "inset 0 1px 1px rgba(255,255,255,0.14)",
                  }}
                >
                  {/* Delicate Recessed Satin-Gold Contact Ring */}
                  <div className="absolute inset-[14px] rounded-[26px] border border-[#C9B49A]/25" />
                </div>
              </div>

              {/* ================================================================= */}
              {/* LAYER 2: SERENE IRIDESCENT SAPPHIRE SILICON DIE (INSIDE VIEW)     */}
              {/* ================================================================= */}
              <div
                className="chip-3d-layer pointer-events-none absolute left-[38px] top-[38px] h-[152px] w-[152px]"
                style={{
                  transform: `translateZ(${dieZ}px)`,
                  opacity: isInside ? 1 : 0,
                  transition:
                    "transform 850ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms ease",
                }}
              >
                {/* Smooth Rounded Die Thickness */}
                <div
                  className="absolute inset-0 rounded-[22px] bg-[#162030]"
                  style={{ transform: "translateZ(-4px)" }}
                />
                <div
                  className="absolute inset-0 rounded-[22px] bg-[#243652]"
                  style={{ transform: "translateZ(-2px)" }}
                />

                {/* Polished Silicon Wafer Crystal Face */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[22px] border border-white/25 p-3.5"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 25%, rgba(41,151,255,0.34) 0%, rgba(16,24,38,0.95) 55%, #161518 100%)",
                    boxShadow:
                      "0 0 36px rgba(41,151,255,0.22), inset 0 1px 1px rgba(255,255,255,0.35)",
                  }}
                >
                  {/* Calm 4-Quadrant Sculpted Compute Core */}
                  <div className="grid h-full w-full grid-cols-2 gap-2">
                    {[0, 1, 2, 3].map((q) => (
                      <div
                        key={`core-${q}`}
                        className="rounded-[12px] border border-white/15"
                        style={{
                          background:
                            q % 2 === 0
                              ? "linear-gradient(135deg, rgba(41,151,255,0.28) 0%, rgba(255,255,255,0.04) 100%)"
                              : "linear-gradient(135deg, rgba(201,180,154,0.22) 0%, rgba(255,255,255,0.03) 100%)",
                        }}
                      />
                    ))}
                  </div>

                  {/* Subtle Centered Die Watermark */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[9px] font-medium tracking-[0.12em] text-white/95 backdrop-blur-md">
                      0 MB EXT VRAM
                    </div>
                  </div>
                </div>
              </div>

              {/* ================================================================= */}
              {/* LAYER 3: SEAMLESS CNC-MILLED TITANIUM MONOLITH LID (ZERO SEAMS)   */}
              {/* ================================================================= */}
              <div
                className="chip-3d-layer pointer-events-none absolute left-[22px] top-[22px] h-[184px] w-[184px]"
                style={{
                  transform: `translateZ(${lidZ}px)`,
                  opacity: isInside ? 0.92 : 1,
                  transition:
                    "transform 900ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease",
                }}
              >
                {/* Stacked Precision Rounded Slices -> Butter-Smooth Milled Corners */}
                {PACKAGE_SLICES.map((slice) => (
                  <div
                    key={`pkg-${slice.z}`}
                    className="absolute inset-0 rounded-[30px]"
                    style={{
                      transform: `translateZ(${slice.z}px)`,
                      background: slice.bg,
                    }}
                  />
                ))}

                {/* Top Bead-Blasted Anodized Titanium Face */}
                <div
                  ref={lidSheenRef}
                  className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[30px] border border-white/22"
                  style={{
                    transform: "translateZ(19px)",
                    background:
                      "radial-gradient(circle at 32% 24%, rgba(255,255,255,0.22) 0%, transparent 62%), linear-gradient(135deg, #32343B 0%, #202228 45%, #131418 100%)",
                    boxShadow:
                      "inset 0 1px 1.5px rgba(255,255,255,0.32), inset 0 -1.5px 3px rgba(0,0,0,0.65)",
                  }}
                >
                  {/* Soft Whisper-Slow Studio Light Sweep */}
                  <div
                    aria-hidden="true"
                    className="animate-studio-sheen pointer-events-none absolute inset-y-0 left-0 w-20"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)",
                    }}
                  />

                  {/* Subtle Recessed Hairline Bevel */}
                  <div className="pointer-events-none absolute inset-[11px] rounded-[21px] border border-white/10" />

                  {/* Pure Apple-Style Minimalist Centered Emblem & Etching */}
                  <svg
                    viewBox="0 0 64 64"
                    className="h-8 w-8 opacity-90"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M14 50V14L24 24"
                      stroke="#F5F5F7"
                      strokeWidth="4.6"
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
                    />
                    <path
                      d="M50 14V50L40 40"
                      stroke="#F5F5F7"
                      strokeWidth="4.6"
                      strokeLinecap="butt"
                      strokeLinejoin="miter"
                    />
                    <path
                      d="M32 24.8V39.2M25.76 28.4L38.24 35.6M25.76 35.6L38.24 28.4"
                      stroke="#C9B49A"
                      strokeWidth="3.0"
                      strokeLinecap="butt"
                    />
                  </svg>

                  <span className="mt-3.5 font-display text-[15px] font-semibold tracking-[0.22em] text-[#F5F5F7]">
                    BASALTIUM
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-medium tracking-[0.22em] text-[#C9B49A]">
                    BSL-01
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Guidance */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 px-3 text-center text-[11px] text-ash/75">
          {isInside
            ? "Drag sideways to inspect the silicon die"
            : "Drag sideways to rotate · Switch to Inside BSL-01"}
        </div>
      </div>

      {/* Clean Minimal Footer Strip */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-hairline pt-3.5 text-xs text-ash">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-4">
          <span>
            <strong className="font-medium text-silkscreen">0 MB</strong> External RAM
          </span>
          <span className="text-hairline">|</span>
          <span>
            <strong className="font-medium text-silkscreen">&lt; 1 ms</strong> Latency
          </span>
          <span className="text-hairline hidden sm:inline">|</span>
          <span className="hidden sm:inline">
            <strong className="font-medium text-silkscreen">&lt; 2.5 W</strong> Passive
          </span>
        </div>

        <Link
          href="/technical"
          className="inline-flex items-center gap-1 font-medium text-copper transition-opacity hover:opacity-80"
        >
          <span>Technical details</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
