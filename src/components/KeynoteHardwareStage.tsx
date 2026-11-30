"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";

const CARRIER_SLICES = [-7, -4.5, -2];
const CAP_SLICES = [0, 3, 6, 9, 12];

export function KeynoteHardwareStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const domeRef = useRef<HTMLDivElement | null>(null);
  const capRef = useRef<HTMLDivElement | null>(null);
  const dieRef = useRef<HTMLDivElement | null>(null);
  const carrierRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    let rafId = 0;
    let current = 0;
    let target = 0;

    const updateTarget = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh * 0.85 - rect.top) / (vh * 0.95);
      target = Math.max(0, Math.min(1, raw));
    };

    const tick = () => {
      current += (target - current) * 0.055;

      const rotX = 52 - current * 6;
      const rotZ = -32 + current * 20;
      const liftScale = 0.95 + current * 0.07;

      if (stackRef.current) {
        stackRef.current.style.transform = `scale(${liftScale.toFixed(3)}) rotateX(${rotX.toFixed(
          2
        )}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      }

      const spread = Math.sin(current * Math.PI * 0.85);
      if (domeRef.current) {
        domeRef.current.style.transform = `translateZ(${(26 + spread * 48).toFixed(1)}px)`;
      }
      if (capRef.current) {
        capRef.current.style.transform = `translateZ(${(6 + spread * 18).toFixed(1)}px)`;
      }
      if (dieRef.current) {
        dieRef.current.style.transform = `translateZ(${(-4 - spread * 6).toFixed(1)}px)`;
      }
      if (carrierRef.current) {
        carrierRef.current.style.transform = `translateZ(${(-16 - spread * 30).toFixed(1)}px)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    updateTarget();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="overview"
      className="scroll-mt-16 relative overflow-hidden bg-[#0A0A0B] py-16 text-[#F5F5F7] sm:py-24 lg:py-32"
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        {/* Clean Left-Aligned Editorial Header (Solid Ink, No Gradient Hype) */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.1em] text-[#98989D] uppercase">
            Why Basaltium (BSL-01)
          </p>
          <h2 className="mt-3 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#F5F5F7] sm:mt-4 sm:text-5xl">
            No external RAM.
            <br />
            No cooling fans.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#98989D] sm:mt-5 sm:text-[17px]">
            Standard edge GPUs spend most of their energy budget pulling model
            weights across off-chip LPDDR memory. BSL-01 removes that memory
            bus entirely by placing quantized weights directly in silicon logic.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-10 sm:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Left: Smooth Scroll-Driven 4-Layer Hardware Assembly */}
          <div className="relative flex h-[280px] items-center justify-center sm:h-[380px] lg:col-span-6 lg:h-[400px]">
            <div className="chip-3d-scene flex h-full w-full items-center justify-center">
              <div className="scale-[0.78] min-[400px]:scale-[0.88] sm:scale-100">
              <div
                ref={stackRef}
                className="chip-3d-world relative h-[220px] w-[220px]"
                style={{ transform: "scale(0.96) rotateX(50deg) rotateZ(-28deg)" }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-18px] rounded-full"
                  style={{
                    transform: "translateZ(-64px)",
                    background:
                      "radial-gradient(circle, rgba(41,151,255,0.16) 0%, rgba(194,178,159,0.08) 48%, transparent 72%)",
                    filter: "blur(26px)",
                  }}
                />

                {/* Layer 1: Carrier */}
                <div
                  ref={carrierRef}
                  className="chip-3d-layer absolute inset-0"
                  style={{ transform: "translateZ(-22px)" }}
                >
                  {CARRIER_SLICES.map((z) => (
                    <div
                      key={`cs-${z}`}
                      className="absolute inset-0 rounded-[34px] bg-[#141519]"
                      style={{ transform: `translateZ(${z}px)` }}
                    />
                  ))}
                  <div
                    className="absolute inset-0 rounded-[34px] border border-white/14"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.07) 0%, transparent 60%), linear-gradient(145deg, #212228 0%, #14151A 60%, #0B0C0F 100%)",
                      boxShadow: "0 24px 54px rgba(0,0,0,0.8)",
                    }}
                  >
                    <div className="absolute inset-[14px] rounded-[24px] border border-[#C2B29F]/20" />
                  </div>
                </div>

                {/* Layer 2: Silicon Die */}
                <div
                  ref={dieRef}
                  className="chip-3d-layer absolute left-[44px] top-[44px] h-[132px] w-[132px]"
                  style={{ transform: "translateZ(-4px)" }}
                >
                  <div
                    className="absolute inset-0 rounded-[20px] border border-white/22 p-3"
                    style={{
                      background:
                        "radial-gradient(circle at 32% 28%, rgba(41,151,255,0.34) 0%, rgba(15,24,38,0.95) 58%, #161518 100%)",
                      boxShadow:
                        "0 0 34px rgba(41,151,255,0.22), inset 0 1px 1px rgba(255,255,255,0.3)",
                    }}
                  >
                    <div className="grid h-full w-full grid-cols-2 gap-2">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={`kd-${i}`}
                          className="rounded-[10px] border border-white/15"
                          style={{
                            background:
                              i % 2 === 0
                                ? "linear-gradient(135deg, rgba(41,151,255,0.26) 0%, transparent 100%)"
                                : "linear-gradient(135deg, rgba(194,178,159,0.2) 0%, transparent 100%)",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Layer 3: Titanium Package */}
                <div
                  ref={capRef}
                  className="chip-3d-layer absolute left-[28px] top-[28px] h-[164px] w-[164px]"
                  style={{ transform: "translateZ(14px)" }}
                >
                  {CAP_SLICES.map((z, idx) => (
                    <div
                      key={`cap-${z}`}
                      className="absolute inset-0 rounded-[28px]"
                      style={{
                        transform: `translateZ(${z}px)`,
                        background: idx > 2 ? "#35373F" : "#1D1F25",
                      }}
                    />
                  ))}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-white/24"
                    style={{
                      transform: "translateZ(13px)",
                      background:
                        "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.2) 0%, transparent 60%), linear-gradient(135deg, #35373E 0%, #202228 50%, #121317 100%)",
                      boxShadow:
                        "inset 0 1px 1px rgba(255,255,255,0.28), 0 16px 32px rgba(0,0,0,0.65)",
                    }}
                  >
                    <span className="font-display text-sm font-semibold tracking-[0.2em] text-white">
                      BASALTIUM
                    </span>
                    <span className="mt-1 font-mono text-[10px] font-medium tracking-[0.18em] text-[#C2B29F]">
                      BSL-01
                    </span>
                  </div>
                </div>

                {/* Layer 4: Passive Thermal Cap */}
                <div
                  ref={domeRef}
                  className="chip-3d-layer absolute left-[42px] top-[42px] h-[136px] w-[136px]"
                  style={{ transform: "translateZ(46px)" }}
                >
                  <div
                    className="absolute inset-0 overflow-hidden rounded-[24px] border border-white/20 backdrop-blur-xs"
                    style={{
                      background:
                        "radial-gradient(circle at 28% 22%, rgba(255,255,255,0.3) 0%, rgba(190,194,204,0.12) 48%, rgba(45,48,56,0.26) 100%)",
                      boxShadow: "inset 0 1px 1px rgba(255,255,255,0.38)",
                    }}
                  >
                    <div className="flex h-full w-full flex-col justify-between p-4 opacity-70">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div
                          key={`groove-${i}`}
                          className="h-[6px] w-full rounded-full"
                          style={{
                            background:
                              "linear-gradient(90deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.36) 45%, rgba(194,178,159,0.2) 100%)",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Hairline Data Comparison (Restrained Geometry) */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#98989D]">
                  Conventional Edge GPU
                </span>
                <span className="font-mono text-xs text-[#FF453A]">
                  82% spent moving data
                </span>
              </div>
              <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[82%] bg-[#FF453A]/85" />
                <div className="h-full w-[18%] bg-white/25" />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 text-xs min-[360px]:grid-cols-3 sm:mt-5 sm:gap-4">
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">External RAM</span>
                  <span className="mt-1 block font-medium text-[#F5F5F7]">
                    2–4 GB LPDDR5
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">Cooling</span>
                  <span className="mt-1 block font-medium text-[#F5F5F7]">
                    15–25 W, fan
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">Latency</span>
                  <span className="mt-1 block font-medium text-[#FF453A]">
                    10–20 ms jitter
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2997FF]/35 bg-[#141416] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-[#F5F5F7]">
                  Nodus Basaltium (BSL-01)
                </span>
                <span className="font-mono text-xs text-[#32D74B]">
                  94% direct compute
                </span>
              </div>
              <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[94%] bg-[#2997FF]" />
                <div className="h-full w-[6%] bg-[#C2B29F]" />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 text-xs min-[360px]:grid-cols-3 sm:mt-5 sm:gap-4">
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">External RAM</span>
                  <span className="mt-1 block font-medium text-[#32D74B]">
                    0 MB external
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">Cooling</span>
                  <span className="mt-1 block font-medium text-[#F5F5F7]">
                    0.8–2.5 W passive
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-[#86868B] sm:text-xs">Latency</span>
                  <span className="mt-1 block font-medium text-[#2997FF]">
                    &lt; 1 ms fixed
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/technical#architecture"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2997FF] transition-opacity hover:opacity-80"
              >
                <span>See oscilloscope traces and workload benchmarks</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
