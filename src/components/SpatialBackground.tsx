"use client";

import React, { useEffect, useRef, useState } from "react";

interface FabStageKeyframe {
  id: string;
  code: string;
  label: string;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  shiftX: number;
  shiftY: number;
  glowA: string;
  glowB: string;
}

const FAB_STAGES: FabStageKeyframe[] = [
  {
    id: "hero",
    code: "00",
    label: "EUV LITHOGRAPHY",
    rotX: 58,
    rotY: 0,
    rotZ: 0,
    scale: 0.96,
    shiftX: 0,
    shiftY: -1,
    glowA: "rgba(31, 240, 208, 0.14)",
    glowB: "rgba(255, 92, 26, 0.14)",
  },
  {
    id: "architecture",
    code: "01",
    label: "M1-M6 METALIZATION",
    rotX: 54,
    rotY: 0,
    rotZ: 180,
    scale: 1.15,
    shiftX: 0,
    shiftY: 0,
    glowA: "rgba(255, 92, 26, 0.17)",
    glowB: "rgba(31, 240, 208, 0.13)",
  },
  {
    id: "ecosystem",
    code: "02",
    label: "LASER SINGULATION",
    rotX: 60,
    rotY: 0,
    rotZ: 360,
    scale: 1.08,
    shiftX: 0,
    shiftY: 0,
    glowA: "rgba(255, 92, 26, 0.18)",
    glowB: "rgba(255, 69, 84, 0.11)",
  },
  {
    id: "hardware",
    code: "03",
    label: "QFN-64 PACKAGING",
    rotX: 55,
    rotY: 0,
    rotZ: 540,
    scale: 1.16,
    shiftX: 0,
    shiftY: 0,
    glowA: "rgba(255, 92, 26, 0.18)",
    glowB: "rgba(31, 240, 208, 0.11)",
  },
  {
    id: "initiate",
    code: "04",
    label: "SMT PCB REFLOW",
    rotX: 52,
    rotY: 0,
    rotZ: 720,
    scale: 1.06,
    shiftX: 0,
    shiftY: 0,
    glowA: "rgba(255, 92, 26, 0.15)",
    glowB: "rgba(31, 240, 208, 0.13)",
  },
];

const NEIGHBOR_DIRS: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

const PCB_EDGE =
  "repeating-linear-gradient(to bottom, #161920 0px, #161920 1.6px, #B46A34 1.6px, #B46A34 2.5px, #0F1218 2.5px, #0F1218 4.2px)";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function SpatialBackground() {
  const [activeStage, setActiveStage] = useState<number>(0);

  // Zero-rerender 60fps DOM refs for every physical fabrication actor
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const depthTextRef = useRef<HTMLSpanElement | null>(null);

  const waferRef = useRef<HTMLDivElement | null>(null);
  const lithoScanRef = useRef<HTMLDivElement | null>(null);
  const lithoBeamRef = useRef<HTMLDivElement | null>(null);

  const metalRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const kerfRef = useRef<HTMLDivElement | null>(null);
  const neighborRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const leadframeRef = useRef<HTMLDivElement | null>(null);
  const moldCapRef = useRef<HTMLDivElement | null>(null);
  const laserEtchRef = useRef<HTMLDivElement | null>(null);

  const pcbRef = useRef<HTMLDivElement | null>(null);
  const reflowSweepRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let anchors: number[] = [];
    let initiateTop = 0;

    const state = {
      targetProgress: 0,
      currentProgress: 0,
      targetFade: 1,
      currentFade: 1,
      targetMouseX: 0,
      targetMouseY: 0,
      mouseX: 0,
      mouseY: 0,
      phase: 0,
      lastStage: 0,
    };

    const measureSections = () => {
      const tops = FAB_STAGES.map((stage, idx) => {
        const el = document.getElementById(stage.id);
        if (!el) return idx * window.innerHeight;
        return el.offsetTop;
      });
      const hardwareTop = tops[3];
      initiateTop = tops[4];
      // Finish the full 5-stage fabrication sequence midway between 03 Hardware and 04 Initiate
      const sequenceEndY = hardwareTop + (initiateTop - hardwareTop) * 0.55;
      anchors = [tops[0], tops[1], tops[2], hardwareTop, sequenceEndY];
    };

    const computeScrollTarget = () => {
      if (anchors.length === 0) measureSections();

      const probeY = window.scrollY + window.innerHeight * 0.42;
      const sequenceEndY = anchors[4];

      // Fade the 3D fabrication environment cleanly out as user enters 04 // INITIATE
      state.targetFade = 1 - smoothstep(sequenceEndY + 30, initiateTop + 140, probeY);

      if (probeY <= anchors[0]) {
        state.targetProgress = 0;
        return;
      }

      const lastIdx = anchors.length - 1;
      if (probeY >= anchors[lastIdx]) {
        state.targetProgress = lastIdx;
        return;
      }

      for (let i = 0; i < lastIdx; i++) {
        const start = anchors[i];
        const end = anchors[i + 1];
        if (probeY >= start && probeY <= end) {
          state.targetProgress = i + (probeY - start) / Math.max(1, end - start);
          return;
        }
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      state.targetMouseX = event.clientX / window.innerWidth - 0.5;
      state.targetMouseY = event.clientY / window.innerHeight - 0.5;
    };

    measureSections();
    computeScrollTarget();
    state.currentProgress = state.targetProgress;
    state.currentFade = state.targetFade;

    window.addEventListener("scroll", computeScrollTarget, { passive: true });
    window.addEventListener("resize", measureSections, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const tick = () => {
      state.currentProgress += (state.targetProgress - state.currentProgress) * 0.085;
      state.currentFade += (state.targetFade - state.currentFade) * 0.1;
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;
      if (!prefersReducedMotion) {
        state.phase += 0.014;
      }

      const p = Math.max(0, Math.min(FAB_STAGES.length - 1, state.currentProgress));
      const idx = Math.min(FAB_STAGES.length - 2, Math.floor(p));
      const frac = p - idx;
      const from = FAB_STAGES[idx];
      const to = FAB_STAGES[idx + 1];

      // Subtle continuous orbital breathing + monotonic spin progression (no left-right wobble)
      const idleSpin = prefersReducedMotion ? 0 : Math.sin(state.phase * 0.4) * 3.0;
      const idleTilt = prefersReducedMotion ? 0 : Math.cos(state.phase * 0.35) * 1.4;

      const rotX = lerp(from.rotX, to.rotX, frac) - state.mouseY * 7 + idleTilt;
      const rotY = state.mouseX * 8;
      const rotZ = lerp(from.rotZ, to.rotZ, frac) + idleSpin;
      const scale = lerp(from.scale, to.scale, frac);
      const shiftX = -state.mouseX * 1.6;
      const shiftY = lerp(from.shiftY, to.shiftY, frac) - state.mouseY * 1.4;

      if (stageContainerRef.current) {
        stageContainerRef.current.style.opacity = state.currentFade.toFixed(3);
      }
      if (hudRef.current) {
        hudRef.current.style.opacity = state.currentFade.toFixed(3);
      }

      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(${shiftX.toFixed(
          2
        )}vw, ${shiftY.toFixed(2)}vh, 0px) scale(${scale.toFixed(
          3
        )}) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
          2
        )}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      }

      // ------------------------------------------------------------------
      // STAGE 00: 300mm WAFER & EUV LITHOGRAPHY OPTICAL SCANNER
      // ------------------------------------------------------------------
      const waferFade = 1 - smoothstep(1.15, 2.05, p);
      if (waferRef.current) {
        waferRef.current.style.opacity = (waferFade * 0.65).toFixed(3);
        const waferDrop = smoothstep(1.15, 2.05, p) * -65;
        waferRef.current.style.transform = `translateZ(${(-20 + waferDrop).toFixed(1)}px)`;
      }

      const lithoOpacity = 1 - smoothstep(0.55, 1.25, p);
      if (lithoScanRef.current) {
        lithoScanRef.current.style.opacity = (lithoOpacity * 0.72).toFixed(3);
        lithoScanRef.current.style.transform = `translateZ(${(84 + (1 - lithoOpacity) * 40).toFixed(1)}px)`;
      }
      if (lithoBeamRef.current && !prefersReducedMotion) {
        const sweepY = Math.sin(state.phase * 1.1) * 115;
        lithoBeamRef.current.style.transform = `translateY(${sweepY.toFixed(1)}px)`;
      }

      // ------------------------------------------------------------------
      // STAGE 01: M1-M6 COPPER METALIZATION LAYERS DEPOSITING ONTO DIE
      // ------------------------------------------------------------------
      const metalAppear = smoothstep(0.35, 0.85, p);
      const metalHide = 1 - smoothstep(2.95, 3.35, p);
      const metalVis = metalAppear * metalHide;
      for (let m = 0; m < 3; m++) {
        const el = metalRefs.current[m];
        if (!el) continue;
        // Each metal layer (M2, M4, M6) deposits sequentially downward onto the silicon die
        const settle = smoothstep(0.55 + m * 0.22, 1.25 + m * 0.22, p);
        const startZ = 95 + m * 36;
        const seatedZ = 6 + m * 5;
        const z = lerp(startZ, seatedZ, settle);
        el.style.opacity = (metalVis * (0.45 + settle * 0.45)).toFixed(3);
        el.style.transform = `translateZ(${z.toFixed(1)}px)`;
      }

      // ------------------------------------------------------------------
      // STAGE 02: LASER DICING KERF CUTS & DIE SINGULATION
      // ------------------------------------------------------------------
      const kerfPeak =
        smoothstep(1.35, 1.85, p) * (1 - smoothstep(2.25, 2.75, p));
      if (kerfRef.current) {
        kerfRef.current.style.opacity = (kerfPeak * 0.85).toFixed(3);
      }

      const diceSep = smoothstep(1.55, 2.45, p);
      const neighborVis =
        smoothstep(0.65, 1.15, p) * (1 - smoothstep(2.25, 2.75, p));
      for (let n = 0; n < 4; n++) {
        const el = neighborRefs.current[n];
        if (!el) continue;
        const [dx, dy] = NEIGHBOR_DIRS[n];
        const moveX = dx * diceSep * 82;
        const moveY = dy * diceSep * 82;
        const dropZ = -diceSep * 55;
        el.style.opacity = (neighborVis * (1 - diceSep * 0.55) * 0.62).toFixed(3);
        el.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(
          1
        )}px, ${dropZ.toFixed(1)}px)`;
      }

      // ------------------------------------------------------------------
      // STAGE 03: QFN-64 ENIG LEADFRAME RISE & EPOXY MOLD ENCAPSULATION
      // ------------------------------------------------------------------
      const lfProgress = smoothstep(2.2, 3.05, p);
      if (leadframeRef.current) {
        const lfZ = lerp(-120, -2, lfProgress);
        leadframeRef.current.style.opacity = (lfProgress * 0.78).toFixed(3);
        leadframeRef.current.style.transform = `translateZ(${lfZ.toFixed(1)}px)`;
      }

      const capDrop = smoothstep(2.45, 3.25, p);
      if (moldCapRef.current) {
        const capZ = lerp(195, 2, capDrop);
        moldCapRef.current.style.opacity = (
          smoothstep(2.35, 2.75, p) * 0.76
        ).toFixed(3);
        moldCapRef.current.style.transform = `translateZ(${capZ.toFixed(1)}px)`;
      }

      const etchPeak =
        smoothstep(2.9, 3.25, p) * (1 - smoothstep(3.45, 3.8, p));
      if (laserEtchRef.current) {
        laserEtchRef.current.style.opacity = (etchPeak * 0.9).toFixed(3);
        const sweepX = Math.sin(state.phase * 1.9) * 56;
        laserEtchRef.current.style.transform = `translate3d(${sweepX.toFixed(
          1
        )}px, 0px, 24px)`;
      }

      // ------------------------------------------------------------------
      // STAGE 04: 6-LAYER ENIG CARRIER PCB & SMT REFLOW THERMAL WAVE
      // ------------------------------------------------------------------
      const pcbRise = smoothstep(3.15, 3.9, p);
      if (pcbRef.current) {
        const pcbZ = lerp(-150, -14, pcbRise);
        pcbRef.current.style.opacity = (pcbRise * 0.72).toFixed(3);
        pcbRef.current.style.transform = `translateZ(${pcbZ.toFixed(1)}px)`;
      }

      if (reflowSweepRef.current) {
        const reflowVis = smoothstep(3.45, 3.9, p);
        reflowSweepRef.current.style.opacity = (reflowVis * 0.65).toFixed(3);
        if (!prefersReducedMotion) {
          const waveX = Math.sin(state.phase * 0.9) * 145;
          reflowSweepRef.current.style.transform = `translateX(${waveX.toFixed(1)}px)`;
        }
      }

      // Dynamic Ambient Lighting & Telemetry HUD (Normalized 0-100% across fab sequence)
      const seqPct = clamp01(p / (FAB_STAGES.length - 1));
      if (ambientRef.current) {
        const gx = Math.round(50 + Math.cos(seqPct * Math.PI * 2) * 22 + state.mouseX * 12);
        const gy = Math.round(44 + Math.sin(seqPct * Math.PI * 2) * 16 + state.mouseY * 10);
        const currentMeta = FAB_STAGES[Math.round(p)];
        ambientRef.current.style.backgroundImage = `radial-gradient(760px 480px at ${gx}% ${gy}%, ${currentMeta.glowA}, transparent 72%), radial-gradient(620px 440px at ${100 - gx}% ${Math.max(15, 85 - gy)}%, ${currentMeta.glowB}, transparent 72%)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(
          0.04,
          seqPct
        ).toFixed(3)})`;
      }

      if (depthTextRef.current) {
        depthTextRef.current.textContent = `SEQ:${String(
          Math.round(seqPct * 100)
        ).padStart(3, "0")}%`;
      }

      const nearest = Math.round(p);
      if (nearest !== state.lastStage) {
        state.lastStage = nearest;
        setActiveStage(nearest);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", computeScrollTarget);
      window.removeEventListener("resize", measureSections);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const currentMeta = FAB_STAGES[activeStage] ?? FAB_STAGES[0];

  return (
    <>
      {/* Fixed Independent 3D Chip Fabrication Sequence Stage */}
      <div
        ref={stageContainerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Dynamic Studio Ambient Lighting */}
        <div
          ref={ambientRef}
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(760px 480px at 72% 28%, rgba(31, 240, 208, 0.14), transparent 72%), radial-gradient(620px 440px at 28% 60%, rgba(255, 92, 26, 0.14), transparent 72%)",
          }}
        />

        {/* Continuous 3D Fabrication World */}
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ perspective: "1250px", perspectiveOrigin: "50% 48%" }}
        >
          <div
            ref={worldRef}
            className="chip-3d-world relative h-[500px] w-[500px] sm:h-[620px] sm:w-[620px]"
            style={{
              transform:
                "translate3d(0vw, -1vh, 0px) scale(0.96) rotateX(58deg) rotateY(0deg) rotateZ(0deg)",
            }}
          >
            {/* PERSISTENT CLEANROOM REFERENCE CHUCK GRID (Z = -170px) */}
            <div
              className="chip-3d-layer absolute inset-[-14%]"
              style={{ transform: "translateZ(-170px)" }}
            >
              <svg viewBox="0 0 600 600" className="h-full w-full opacity-35">
                <defs>
                  <pattern id="fab-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                    <path d="M 44 0 L 0 0 0 44" fill="none" stroke="var(--cad-stroke)" strokeWidth="0.85" />
                  </pattern>
                  <radialGradient id="fab-mask-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="70%" stopColor="white" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <mask id="fab-floor-mask">
                    <rect width="600" height="600" fill="url(#fab-mask-grad)" />
                  </mask>
                </defs>
                <g mask="url(#fab-floor-mask)">
                  <rect width="600" height="600" fill="url(#fab-grid)" />
                  <line x1="300" y1="0" x2="300" y2="600" stroke="var(--color-copper-trace)" strokeWidth="0.8" opacity="0.4" />
                  <line x1="0" y1="300" x2="600" y2="300" stroke="var(--color-litho-ice)" strokeWidth="0.8" opacity="0.35" />
                </g>
              </svg>
            </div>

            {/* ============================================================== */}
            {/* ACTOR 1: 300MM MONOCRYSTALLINE SILICON WAFER (STAGE 00 -> 01)  */}
            {/* ============================================================== */}
            <div
              ref={waferRef}
              className="chip-3d-layer absolute inset-[6%]"
              style={{ transform: "translateZ(-20px)", opacity: 0.65 }}
            >
              <svg viewBox="0 0 440 440" className="h-full w-full">
                {/* 300mm Silicon Wafer Rim with Orientation Flat Notch */}
                <path
                  d="M 185 417 A 198 198 0 1 1 255 417 L 255 410 H 185 Z"
                  fill="var(--cad-panel)"
                  fillOpacity="0.45"
                  stroke="var(--cad-stroke-strong)"
                  strokeWidth="1.4"
                />
                <circle
                  cx="220"
                  cy="220"
                  r="182"
                  fill="none"
                  stroke="var(--color-litho-ice)"
                  strokeWidth="0.8"
                  strokeDasharray="4 8"
                  opacity="0.6"
                />
                {/* Etched Reticle Die Array across Wafer */}
                {Array.from({ length: 9 }, (_, i) => {
                  const pos = 68 + i * 38;
                  return (
                    <React.Fragment key={`wd-${i}`}>
                      <line x1={pos} y1="54" x2={pos} y2="386" stroke="var(--cad-stroke)" strokeWidth="0.7" />
                      <line x1="54" y1={pos} x2="386" y2={pos} stroke="var(--cad-stroke)" strokeWidth="0.7" />
                    </React.Fragment>
                  );
                })}
                {/* Center Reticle Target Highlight */}
                <rect
                  x="182"
                  y="182"
                  width="76"
                  height="76"
                  fill="var(--cad-copper-fill)"
                  stroke="var(--color-copper-trace)"
                  strokeWidth="1.2"
                  opacity="0.75"
                />
              </svg>
            </div>

            {/* EUV LITHOGRAPHY OPTICAL RETICLE & SCANNING EXPOSURE SLIT */}
            <div
              ref={lithoScanRef}
              className="chip-3d-layer absolute inset-[14%] overflow-hidden"
              style={{ transform: "translateZ(84px)", opacity: 0.72 }}
            >
              <svg viewBox="0 0 360 360" className="h-full w-full">
                <circle
                  cx="180"
                  cy="180"
                  r="158"
                  fill="none"
                  stroke="var(--color-litho-ice)"
                  strokeWidth="0.9"
                  strokeDasharray="2 10"
                  opacity="0.65"
                />
                <path
                  d="M 180 4 V 28 M 180 332 V 356 M 4 180 H 28 M 332 180 H 356"
                  stroke="var(--color-copper-trace)"
                  strokeWidth="1.4"
                />
              </svg>
              {/* Sweeping EUV Exposure Slit */}
              <div
                ref={lithoBeamRef}
                className="absolute inset-x-[12%] top-1/2 h-[22px] -translate-y-1/2 border-y border-litho/80"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(31,240,208,0.03) 0%, rgba(31,240,208,0.22) 50%, rgba(31,240,208,0.03) 100%)",
                }}
              />
            </div>

            {/* ============================================================== */}
            {/* ACTOR 2: 4 NEIGHBOR DIES THAT SEPARATE DURING LASER DICING     */}
            {/* ============================================================== */}
            {NEIGHBOR_DIRS.map(([dx, dy], idx) => (
              <div
                key={`nd-${idx}`}
                ref={(el) => {
                  neighborRefs.current[idx] = el;
                }}
                className="chip-3d-layer absolute h-[112px] w-[112px]"
                style={{
                  left: `calc(50% - 56px + ${dx * 124}px)`,
                  top: `calc(50% - 56px + ${dy * 124}px)`,
                  opacity: 0,
                }}
              >
                <div className="h-full w-full border border-[var(--cad-stroke-strong)] bg-[var(--cad-panel)]/70 p-2">
                  <svg viewBox="0 0 100 100" className="h-full w-full opacity-75">
                    <rect x="6" y="6" width="88" height="88" fill="none" stroke="var(--cad-stroke)" strokeWidth="0.8" />
                    <rect x="14" y="14" width="32" height="32" fill="none" stroke="var(--cad-stroke-strong)" strokeWidth="0.7" />
                    <rect x="54" y="14" width="32" height="32" fill="none" stroke="var(--cad-stroke-strong)" strokeWidth="0.7" />
                    <rect x="14" y="54" width="32" height="32" fill="none" stroke="var(--cad-stroke-strong)" strokeWidth="0.7" />
                    <rect x="54" y="54" width="32" height="32" fill="none" stroke="var(--cad-stroke-strong)" strokeWidth="0.7" />
                  </svg>
                </div>
              </div>
            ))}

            {/* LASER DICING KERF CUT LINES (GLOWING COPPER SAW CHANNELS) */}
            <div
              ref={kerfRef}
              className="chip-3d-layer absolute inset-[8%]"
              style={{ transform: "translateZ(18px)", opacity: 0 }}
            >
              <svg viewBox="0 0 420 420" className="h-full w-full">
                {/* 4 Kerf Saw Lines framing the central hero die */}
                <line x1="146" y1="16" x2="146" y2="404" stroke="var(--color-copper-trace)" strokeWidth="1.4" strokeDasharray="10 6" />
                <line x1="274" y1="16" x2="274" y2="404" stroke="var(--color-copper-trace)" strokeWidth="1.4" strokeDasharray="10 6" />
                <line x1="16" y1="146" x2="404" y2="146" stroke="var(--color-copper-trace)" strokeWidth="1.4" strokeDasharray="10 6" />
                <line x1="16" y1="274" x2="404" y2="274" stroke="var(--color-copper-trace)" strokeWidth="1.4" strokeDasharray="10 6" />
                {/* Laser Kerf Intersection Spark Crosshairs */}
                {[
                  [146, 146],
                  [274, 146],
                  [146, 274],
                  [274, 274],
                ].map(([cx, cy], ki) => (
                  <g key={`kp-${ki}`}>
                    <circle cx={cx} cy={cy} r="5" fill="none" stroke="var(--color-litho-ice)" strokeWidth="1.2" />
                    <circle cx={cx} cy={cy} r="1.8" fill="var(--color-copper-trace)" />
                  </g>
                ))}
              </svg>
            </div>

            {/* ============================================================== */}
            {/* ACTOR 3: CENTRAL HERO SILICON DIE + M1-M6 METAL DEPOSITION     */}
            {/* ============================================================== */}
            <div
              className="chip-3d-layer absolute left-1/2 top-1/2 h-[120px] w-[120px] -translate-x-1/2 -translate-y-1/2"
              style={{ transform: "translateZ(0px)" }}
            >
              {/* Bare Silicon Substrate Core */}
              <div className="absolute inset-0 border border-litho/60 bg-[var(--cad-panel)]/85">
                <svg viewBox="0 0 120 120" className="h-full w-full">
                  <rect x="6" y="6" width="108" height="108" fill="none" stroke="var(--cad-stroke-strong)" strokeWidth="0.9" />
                  <rect x="14" y="88" width="92" height="18" fill="var(--cad-void-bg)" stroke="var(--color-thermal-red)" strokeWidth="0.8" strokeDasharray="2 2" />
                </svg>
              </div>

              {/* 3 Depositing Copper Metalization Layers (M2, M4, M6) */}
              {[0, 1, 2].map((mIdx) => (
                <div
                  key={`metal-${mIdx}`}
                  ref={(el) => {
                    metalRefs.current[mIdx] = el;
                  }}
                  className="chip-3d-layer absolute inset-[6px]"
                  style={{ opacity: 0, transform: `translateZ(${95 + mIdx * 36}px)` }}
                >
                  <svg viewBox="0 0 108 108" className="h-full w-full">
                    {mIdx === 0 && (
                      /* M2: Hardwired Weight-Stationary Systolic Tile Grid */
                      <g fill="none" stroke="var(--color-copper-trace)" strokeWidth="0.95">
                        {[10, 32, 54, 76].map((x) =>
                          [10, 32, 54].map((y) => (
                            <rect key={`m2-${x}-${y}`} x={x} y={y} width="18" height="16" fill="var(--cad-copper-fill)" fillOpacity="0.4" />
                          ))
                        )}
                      </g>
                    )}
                    {mIdx === 1 && (
                      /* M4: High-Speed Litho Cyan Inter-Tile Bus & H-Tree Clock */
                      <g fill="none" stroke="var(--color-litho-ice)" strokeWidth="1.1">
                        <line x1="54" y1="8" x2="54" y2="74" />
                        <line x1="12" y1="41" x2="96" y2="41" />
                        <path d="M 28 16 V 66 M 80 16 V 66" strokeDasharray="4 3" />
                        <circle cx="54" cy="41" r="4" fill="var(--cad-surface)" />
                      </g>
                    )}
                    {mIdx === 2 && (
                      /* M6: Top Power Distribution Grid + Perimeter Bond Pads */
                      <g fill="none" stroke="var(--color-copper-trace)" strokeWidth="1.1">
                        <rect x="4" y="4" width="100" height="100" strokeDasharray="6 4" />
                        {[18, 36, 54, 72, 90].map((pos) => (
                          <React.Fragment key={`m6-${pos}`}>
                            <rect x={pos - 2} y="0" width="4" height="4" fill="var(--color-copper-trace)" />
                            <rect x={pos - 2} y="104" width="4" height="4" fill="var(--color-copper-trace)" />
                            <rect x="0" y={pos - 2} width="4" height="4" fill="var(--color-litho-ice)" />
                            <rect x="104" y={pos - 2} width="4" height="4" fill="var(--color-litho-ice)" />
                          </React.Fragment>
                        ))}
                      </g>
                    )}
                  </svg>
                </div>
              ))}
            </div>

            {/* ============================================================== */}
            {/* ACTOR 4: BRUSHED-ENIG QFN-64 LEADFRAME & WIRE-BONDS (STAGE 03) */}
            {/* ============================================================== */}
            <div
              ref={leadframeRef}
              className="chip-3d-layer absolute left-1/2 top-1/2 h-[182px] w-[182px] -translate-x-1/2 -translate-y-1/2"
              style={{ transform: "translateZ(-120px)", opacity: 0 }}
            >
              <svg viewBox="0 0 182 182" className="h-full w-full">
                {/* Thermal Paddle */}
                <rect x="46" y="46" width="90" height="90" fill="var(--cad-copper-fill)" stroke="var(--color-copper-trace)" strokeWidth="1.1" />
                {/* Perimeter ENIG QFN Leads + Gold Bond-Wire Spokes */}
                {Array.from({ length: 12 }, (_, i) => {
                  const pos = 24 + i * 12;
                  return (
                    <React.Fragment key={`qfn-${i}`}>
                      <rect x={pos - 2} y="2" width="4" height="14" fill="var(--color-copper-trace)" />
                      <line x1={pos} y1="16" x2={pos} y2="34" stroke="var(--color-litho-ice)" strokeWidth="0.7" opacity="0.7" />
                      <rect x={pos - 2} y="166" width="4" height="14" fill="var(--color-copper-trace)" />
                      <line x1={pos} y1="148" x2={pos} y2="166" stroke="var(--color-litho-ice)" strokeWidth="0.7" opacity="0.7" />
                      <rect x="2" y={pos - 2} width="14" height="4" fill="var(--color-copper-trace)" />
                      <line x1="16" y1={pos} x2="34" y2={pos} stroke="var(--color-litho-ice)" strokeWidth="0.7" opacity="0.7" />
                      <rect x="166" y={pos - 2} width="14" height="4" fill="var(--color-copper-trace)" />
                      <line x1="148" y1={pos} x2="166" y2={pos} stroke="var(--color-litho-ice)" strokeWidth="0.7" opacity="0.7" />
                    </React.Fragment>
                  );
                })}
              </svg>
            </div>

            {/* ============================================================== */}
            {/* ACTOR 5: 3D EXTRUDED EPOXY MOLD CAP & LASER ETCHING (STAGE 03) */}
            {/* ============================================================== */}
            <div
              ref={moldCapRef}
              className="chip-3d-layer absolute left-1/2 top-1/2 h-[156px] w-[156px] -translate-x-1/2 -translate-y-1/2"
              style={{ transform: "translateZ(195px)", opacity: 0 }}
            >
              {/* 4 Extruded Epoxy Package Side Walls (18px thick) */}
              <div
                className="absolute left-0 top-full h-[18px] w-full origin-top border border-copper/45 bg-[#161922]"
                style={{ transform: "rotateX(-90deg)" }}
              />
              <div
                className="absolute left-0 bottom-full h-[18px] w-full origin-bottom border border-copper/45 bg-[#1D222D]"
                style={{ transform: "rotateX(90deg)" }}
              />
              <div
                className="absolute top-0 left-full h-full w-[18px] origin-left border border-litho/35 bg-[#10131A]"
                style={{ transform: "rotateY(90deg)" }}
              />
              <div
                className="absolute top-0 right-full h-full w-[18px] origin-right border border-litho/35 bg-[#191E28]"
                style={{ transform: "rotateY(-90deg)" }}
              />

              {/* Top Laser-Etched Molded Package Face */}
              <div
                className="absolute inset-0 border border-copper/75 bg-[#0F1218]/95"
                style={{ transform: "translateZ(18px)" }}
              >
                <svg viewBox="0 0 156 156" className="h-full w-full">
                  <polygon points="18,6 150,6 150,150 6,150 6,18" fill="none" stroke="#2D3546" strokeWidth="1" />
                  <line x1="0" y1="16" x2="16" y2="0" stroke="#FF5C1A" strokeWidth="2.6" />
                  <circle cx="20" cy="20" r="3.6" fill="none" stroke="#FF5C1A" strokeWidth="1.1" />
                  <text
                    x="78"
                    y="72"
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="1.6"
                  >
                    BASALTIUM
                  </text>
                  <text
                    x="78"
                    y="89"
                    textAnchor="middle"
                    fill="#FF5C1A"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    fontSize="7.5"
                    letterSpacing="1.2"
                  >
                    NL-BSL-01 // 0MB VRAM
                  </text>
                </svg>
              </div>

              {/* Laser Marking Beam Sweeping Across Epoxy Top */}
              <div
                ref={laserEtchRef}
                className="absolute inset-y-2 left-1/2 w-[3px] bg-copper shadow-[0_0_16px_rgba(255,92,26,0.9)]"
                style={{ transform: "translate3d(0px, 0px, 24px)", opacity: 0 }}
              />
            </div>

            {/* ============================================================== */}
            {/* ACTOR 6: 6-LAYER ENIG CARRIER PCB & SMT REFLOW (STAGE 04)      */}
            {/* ============================================================== */}
            <div
              ref={pcbRef}
              className="chip-3d-layer absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2"
              style={{ transform: "translateZ(-150px)", opacity: 0 }}
            >
              {/* PCB Top Face */}
              <div className="relative h-full w-full overflow-hidden border border-copper/50 bg-[#0B0D12]/90">
                <svg viewBox="0 0 330 330" className="h-full w-full">
                  {/* Routed Differential Serpentine Traces Radiating from Mounted Basaltium IC */}
                  <g fill="none" stroke="#262E3E" strokeWidth="1.4">
                    <path d="M 78 130 H 38 L 22 114 H 6" />
                    <path d="M 78 165 H 6" />
                    <path d="M 78 200 H 38 L 22 216 H 6" />

                    <path d="M 252 126 H 276 V 114 H 288 V 138 H 300 V 126 H 324" />
                    <path d="M 252 165 H 324" />
                    <path d="M 252 204 H 276 V 192 H 288 V 216 H 300 V 204 H 324" />

                    <path d="M 135 78 V 18" />
                    <path d="M 165 78 V 8" />
                    <path d="M 195 78 V 18" />
                    <path d="M 135 252 V 312" />
                    <path d="M 165 252 V 322" />
                    <path d="M 195 252 V 312" />
                  </g>
                  {/* Active Powered Signal Pulses */}
                  <path d="M 6 165 H 78" fill="none" stroke="#FF5C1A" strokeWidth="1.8" className="animate-signal-sweep" />
                  <path d="M 252 165 H 324" fill="none" stroke="#1FF0D0" strokeWidth="1.8" className="animate-signal-fast" />
                  {/* Courtyard & Corner Mounting Holes */}
                  {[
                    [20, 20],
                    [310, 20],
                    [20, 310],
                    [310, 310],
                  ].map(([cx, cy], hi) => (
                    <circle key={`mh-${hi}`} cx={cx} cy={cy} r="7" fill="none" stroke="#FF5C1A" strokeWidth="1.2" opacity="0.8" />
                  ))}
                </svg>

                {/* Warm SMT Reflow Solder Thermal Wave */}
                <div
                  ref={reflowSweepRef}
                  className="absolute inset-y-0 left-1/2 w-[56px] -translate-x-1/2"
                  style={{
                    opacity: 0,
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(255,92,26,0.28) 50%, transparent 100%)",
                  }}
                />
              </div>

              {/* PCB 4 Extruded Copper-Core Side Walls */}
              <div
                className="absolute left-0 top-full h-[14px] w-full origin-top border-x border-[#2B3240]"
                style={{ transform: "rotateX(-90deg)", background: PCB_EDGE }}
              />
              <div
                className="absolute left-0 bottom-full h-[14px] w-full origin-bottom border-x border-[#2B3240]"
                style={{ transform: "rotateX(90deg)", background: PCB_EDGE }}
              />
              <div
                className="absolute top-0 left-full h-full w-[14px] origin-left border-y border-[#2B3240]"
                style={{
                  transform: "rotateY(90deg)",
                  background:
                    "repeating-linear-gradient(to right, #161920 0px, #161920 1.6px, #B46A34 1.6px, #B46A34 2.5px, #0F1218 2.5px, #0F1218 4.2px)",
                }}
              />
              <div
                className="absolute top-0 right-full h-full w-[14px] origin-right border-y border-[#2B3240]"
                style={{
                  transform: "rotateY(-90deg)",
                  background:
                    "repeating-linear-gradient(to right, #161920 0px, #161920 1.6px, #B46A34 1.6px, #B46A34 2.5px, #0F1218 2.5px, #0F1218 4.2px)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Semiconductor Fabrication Sequence HUD (Desktop xl+) */}
      <aside
        ref={hudRef}
        aria-label="3D chip fabrication sequence progress"
        className="pointer-events-none fixed right-4 bottom-5 z-30 hidden border border-hairline bg-carbon/92 px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-ash xl:flex xl:items-center xl:gap-3"
      >
        <div className="relative h-7 w-[3px] bg-hairline">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-top bg-copper"
            style={{ transform: "scaleY(0.05)" }}
          />
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] text-ash/75">
            FAB {"//"} <span ref={depthTextRef}>SEQ:000%</span>
          </span>
          <span className="mt-0.5 text-silkscreen font-semibold">
            <span className="text-copper">{currentMeta.code}</span> {currentMeta.label}
          </span>
        </div>
      </aside>
    </>
  );
}
