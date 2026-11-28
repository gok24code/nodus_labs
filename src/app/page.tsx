import React from "react";
import { Navbar } from "@/components/Navbar";
import { SpatialBackground } from "@/components/SpatialBackground";
import { HeroChipVisualizer } from "@/components/HeroChipVisualizer";
import { MemoryWallSection } from "@/components/MemoryWallSection";
import { EcosystemMatrix } from "@/components/EcosystemMatrix";
import { HardwareLineup } from "@/components/HardwareLineup";
import { PartnerSection } from "@/components/PartnerSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      {/* Independent Scroll-Reactive 3D Spatial Environment */}
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* 00 // HERO SECTION */}
          <section id="hero" className="relative overflow-hidden bg-transparent">
            <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
              {/* Section Index Tag */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-hairline/80 pb-4">
                <span className="font-mono text-[11px] tracking-[0.16em] text-ash uppercase">
                  00 // HARDWIRED EMBEDDED INTELLIGENCE
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-ash">
                  DOC // NL-ARCH-REV1.0
                </span>
              </div>

              {/* 2-Column Hero Grid */}
              <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Thesis & Sharp CTAs */}
                <div className="lg:col-span-6">
                  <div className="inline-flex items-center gap-2 border border-litho/35 bg-litho/10 px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-litho">
                    <span className="animate-status-blink" aria-hidden="true">
                      ●
                    </span>
                    <span>SILICON R&amp;D ACTIVE</span>
                  </div>

                  <h1 className="mt-5 font-display text-4xl font-bold leading-[1.03] tracking-[-0.03em] text-silkscreen sm:text-5xl lg:text-[58px]">
                    Where software becomes{" "}
                    <span className="text-copper">silicon.</span>
                  </h1>

                  <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash sm:text-base">
                    Nodus Labs eliminates external VRAM bottlenecks by hardwiring
                    trained Edge AI models directly into silicon—backed by vertically
                    integrated PCB, SoM, and bare-metal embedded systems engineering.
                  </p>

                  {/* Sharp CTAs */}
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <a
                      href="#architecture"
                      className="inline-flex items-center justify-center border border-copper bg-copper px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.12em] text-white transition-all hover:brightness-110"
                    >
                      EXPLORE ARCHITECTURE -&gt;
                    </a>
                    <a
                      href="#initiate"
                      className="inline-flex items-center justify-center border border-hairline bg-carbon/90 px-5 py-3.5 font-mono text-xs font-medium tracking-[0.12em] text-silkscreen transition-colors hover:border-copper hover:text-copper"
                    >
                      PARTNER WITH US
                    </a>
                  </div>

                  {/* Compact Datasheet Summary Strip */}
                  <div className="mt-10 grid grid-cols-3 border border-hairline bg-carbon/90">
                    <div className="border-r border-hairline p-3 sm:p-3.5">
                      <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                        EXT VRAM
                      </span>
                      <span className="mt-1 block font-mono text-xs font-semibold text-litho sm:text-sm">
                        0 MB
                      </span>
                    </div>
                    <div className="border-r border-hairline p-3 sm:p-3.5">
                      <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                        LATENCY
                      </span>
                      <span className="mt-1 block font-mono text-xs font-semibold text-copper sm:text-sm">
                        &lt; 1 MS
                      </span>
                    </div>
                    <div className="p-3 sm:p-3.5">
                      <span className="block font-mono text-[9px] tracking-[0.12em] text-ash">
                        VERTICAL STACK
                      </span>
                      <span className="mt-1 block font-mono text-xs font-semibold text-silkscreen sm:text-sm">
                        PCB -&gt; ASIC
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Klast-E1 3D Visualizer */}
                <div className="lg:col-span-6">
                  <HeroChipVisualizer />
                </div>
              </div>
            </div>
          </section>

          {/* 01 // ARCHITECTURE — THE MEMORY WALL COMPARISON */}
          <MemoryWallSection />

          {/* 02 // VERTICAL STACK — T-SHAPED ECOSYSTEM MATRIX */}
          <EcosystemMatrix />

          {/* 03 // HARDWARE LINEUP — BASALTIUM FLAGSHIP SILICON */}
          <HardwareLineup />

          {/* 04 // INITIATE — ENGINEERING MANIFESTO & PARTNER INQUIRY */}
          <PartnerSection />
        </main>

        <Footer />
      </div>
    </div>
  );
}
