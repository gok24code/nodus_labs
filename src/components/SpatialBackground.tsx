"use client";

import React, { useEffect, useRef } from "react";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function windowFade(
  p: number,
  fadeInStart: number,
  fadeInEnd: number,
  fadeOutStart: number,
  fadeOutEnd: number
) {
  const enter = smoothstep(fadeInStart, fadeInEnd, p);
  const exit = 1 - smoothstep(fadeOutStart, fadeOutEnd, p);
  return clamp01(enter * exit);
}

/**
 * Quiet, restrained architectural ambient layer:
 * 1) Subtle Apple Blue cursor light smoothly following pointer movement.
 * 2) Minimal hairline wafer & spatial perception rings shifting calmly with scroll,
 *    keeping foreground typography crisp and unobstructed.
 */
export function SpatialBackground() {
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const waferRingRef = useRef<HTMLDivElement | null>(null);
  const dieContourRef = useRef<HTMLDivElement | null>(null);
  const perceptionRingsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;

    const state = {
      cursorX: typeof window !== "undefined" ? window.innerWidth * 0.55 : 640,
      cursorY: typeof window !== "undefined" ? window.innerHeight * 0.3 : 300,
      targetCursorX: typeof window !== "undefined" ? window.innerWidth * 0.55 : 640,
      targetCursorY: typeof window !== "undefined" ? window.innerHeight * 0.3 : 300,
      normX: 0,
      normY: 0,
      targetNormX: 0,
      targetNormY: 0,
      scrollP: 0,
      targetScrollP: 0,
    };

    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      state.targetScrollP = clamp01(window.scrollY / maxScroll);
    };

    const handlePointerMove = (event: PointerEvent) => {
      state.targetCursorX = event.clientX;
      state.targetCursorY = event.clientY;
      state.targetNormX = event.clientX / Math.max(1, window.innerWidth) - 0.5;
      state.targetNormY = event.clientY / Math.max(1, window.innerHeight) - 0.5;
    };

    updateScroll();
    state.scrollP = state.targetScrollP;

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const tick = () => {
      state.cursorX += (state.targetCursorX - state.cursorX) * 0.06;
      state.cursorY += (state.targetCursorY - state.cursorY) * 0.06;
      state.normX += (state.targetNormX - state.normX) * 0.045;
      state.normY += (state.targetNormY - state.normY) * 0.045;
      state.scrollP += (state.targetScrollP - state.scrollP) * 0.05;

      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${(
          state.cursorX - 340
        ).toFixed(1)}px, ${(state.cursorY - 340).toFixed(1)}px, 0)`;
      }

      if (!prefersReduced && worldRef.current) {
        const p = state.scrollP;
        const rotX = 58 - p * 12 - state.normY * 4;
        const rotY = state.normX * 5;
        const rotZ = -18 + p * 90;
        const shiftX = 14 - p * 26 - state.normX * 1.5;
        const shiftY = -4 + Math.sin(p * Math.PI) * 5;

        worldRef.current.style.transform = `translate3d(${shiftX.toFixed(
          2
        )}vw, ${shiftY.toFixed(2)}vh, 0px) rotateX(${rotX.toFixed(
          2
        )}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;

        if (waferRingRef.current) {
          const vis = 1 - smoothstep(0.28, 0.48, p);
          waferRingRef.current.style.opacity = vis.toFixed(3);
        }
        if (dieContourRef.current) {
          const vis = windowFade(p, 0.24, 0.4, 0.65, 0.8);
          dieContourRef.current.style.opacity = vis.toFixed(3);
        }
        if (perceptionRingsRef.current) {
          const vis = windowFade(p, 0.62, 0.76, 0.88, 0.97);
          perceptionRingsRef.current.style.opacity = vis.toFixed(3);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle Apple Blue Cursor Light (Desktop pointer devices only) */}
      <div
        ref={cursorGlowRef}
        className="hidden md:block absolute left-0 top-0 h-[680px] w-[680px] rounded-full will-change-transform"
        style={{
          transform: "translate3d(25vw, 10vh, 0)",
          background:
            "radial-gradient(circle at center, var(--cursor-blue-glow) 0%, rgba(0, 113, 227, 0.02) 45%, transparent 72%)",
          filter: "blur(32px)",
        }}
      />

      {/* Restrained Architectural 3D Hairline Depth (No Floating Translucent Boxes) */}
      <div
        className="flex h-full w-full items-center justify-center"
        style={{
          perspective: "1400px",
          perspectiveOrigin: "50% 48%",
          opacity: "var(--spatial-3d-opacity)",
        }}
      >
        <div
          ref={worldRef}
          className="chip-3d-world relative h-[520px] w-[520px]"
          style={{
            transform: "translate3d(14vw, -4vh, 0px) rotateX(58deg) rotateZ(-18deg)",
          }}
        >
          {/* Stage 1: Fine Wafer Arc & Silicon Die Outline */}
          <div
            ref={waferRingRef}
            className="chip-3d-layer absolute inset-0 flex items-center justify-center"
            style={{ opacity: 1 }}
          >
            <div className="absolute h-[480px] w-[480px] rounded-full border border-hairline" />
            <div className="absolute h-[340px] w-[340px] rounded-full border border-copper/25" />
            <div
              className="h-[170px] w-[170px] rounded-2xl border border-hairline"
              style={{ transform: "translateZ(20px)" }}
            />
          </div>

          {/* Stage 2: Stacked Thin Hairline Silicon Planes */}
          <div
            ref={dieContourRef}
            className="chip-3d-layer absolute inset-0 flex items-center justify-center"
            style={{ opacity: 0 }}
          >
            <div
              className="absolute h-[260px] w-[260px] rounded-2xl border border-copper/28"
              style={{ transform: "translateZ(36px)" }}
            />
            <div
              className="absolute h-[260px] w-[260px] rounded-2xl border border-hairline"
              style={{ transform: "translateZ(0px)" }}
            />
            <div
              className="absolute h-[260px] w-[260px] rounded-2xl border border-hairline"
              style={{ transform: "translateZ(-36px)" }}
            />
          </div>

          {/* Stage 3: Clean Edge Spatial Concentric Rings */}
          <div
            ref={perceptionRingsRef}
            className="chip-3d-layer absolute inset-0 flex items-center justify-center"
            style={{ opacity: 0 }}
          >
            {[460, 340, 220, 110].map((size, idx) => (
              <div
                key={`arc-${size}`}
                className="absolute rounded-full border"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  transform: `translateZ(${(idx - 1) * 16}px)`,
                  borderColor:
                    idx === 1
                      ? "rgba(0, 113, 227, 0.28)"
                      : "var(--color-trace-hairline)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
