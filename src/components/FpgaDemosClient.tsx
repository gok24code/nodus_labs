"use client";

import React from "react";
import { ComingSoonGate } from "./ComingSoonGate";
import { useLanguage } from "./LanguageProvider";

export function FpgaDemosClient() {
  const { t } = useLanguage();
  const f = t.fpga;

  return (
    <ComingSoonGate phase="phase2">
      <div className="hero-studio-glow min-h-screen bg-obsidian py-12 text-silkscreen sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                {f.eyebrow}
              </p>
              <h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.035em] text-silkscreen sm:text-5xl">
                {f.title}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ash">
                {f.subtitle}
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 border-y border-hairline py-4 font-mono text-xs">
                <div>
                  <span className="block text-ash">BOARD FLOW</span>
                  <span className="mt-1 block text-base font-semibold text-copper">
                    FPGA RTL
                  </span>
                </div>
                <div>
                  <span className="block text-ash">DATAPATH</span>
                  <span className="mt-1 block text-base font-semibold text-litho">
                    1.58-Bit Ternary
                  </span>
                </div>
                <div>
                  <span className="block text-ash">STAGE</span>
                  <span className="mt-1 block text-base font-semibold text-silkscreen">
                    Phase 02
                  </span>
                </div>
              </div>
            </div>

            {/* Stylized FPGA Evaluation Board Silhouette behind blur */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-hairline bg-[#111318] p-6 text-[#F5F5F7]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs text-[#98989D]">
                  <span>NODUS FPGA VALIDATION BENCH</span>
                  <span className="text-[#2997FF]">LUT FABRIC</span>
                </div>
                <div className="mt-5 grid grid-cols-6 gap-2">
                  {Array.from({ length: 24 }, (_, idx) => (
                    <div
                      key={`lut-${idx}`}
                      className={`h-10 rounded-lg border ${
                        idx % 3 === 0
                          ? "border-[#2997FF]/50 bg-[#2997FF]/20"
                          : idx % 4 === 0
                            ? "border-[#32D74B]/45 bg-[#32D74B]/15"
                            : "border-white/10 bg-white/[0.04]"
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <span className="text-[#86868B]">SYNTHESIS TARGET</span>
                    <span className="mt-1 block text-sm font-semibold text-white">
                      Programmable Logic
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <span className="text-[#86868B]">NEXT MILESTONE</span>
                    <span className="mt-1 block text-sm font-semibold text-[#32D74B]">
                      Basaltium Path
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {f.cards.map((card) => (
              <div
                key={card.tag}
                className="soft-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between font-mono text-xs text-ash">
                  <span>{card.tag}</span>
                  <span className="text-copper">{card.metric}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-silkscreen">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm text-ash">{card.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ComingSoonGate>
  );
}
