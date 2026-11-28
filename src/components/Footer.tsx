import React from "react";
import { BrandLogo } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-carbon/90">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-8 md:flex-row md:items-center">
          <div>
            <a href="#top" aria-label="Back to top">
              <BrandLogo size={26} />
            </a>
            <p className="mt-2.5 max-w-sm font-mono text-[11px] leading-relaxed text-ash">
              Embedded systems &amp; hardwired Edge AI silicon. Where trained software
              becomes deterministic physical logic.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[11px] tracking-[0.12em] text-ash"
          >
            <a href="#architecture" className="transition-colors hover:text-silkscreen">
              ARCHITECTURE
            </a>
            <a href="#ecosystem" className="transition-colors hover:text-silkscreen">
              ECOSYSTEM
            </a>
            <a href="#hardware" className="transition-colors hover:text-silkscreen">
              HARDWARE
            </a>
            <a href="#initiate" className="transition-colors hover:text-copper">
              PARTNER
            </a>
          </nav>
        </div>

        {/* Terminal-Style Static System Metadata */}
        <div className="mt-6 flex flex-col justify-between gap-3 font-mono text-[10px] tracking-[0.1em] text-ash sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-silkscreen">
              <span className="inline-block h-1.5 w-1.5 bg-litho" />
              SYS: NODUS-WEB // REV 1.0
            </span>
            <span className="text-hairline hidden sm:inline">|</span>
            <span>FOCUS: EMBEDDED &amp; HARDWIRED SILICON</span>
            <span className="text-hairline hidden lg:inline">|</span>
            <span className="hidden lg:inline text-copper">FLAGSHIP: KLAST-E1</span>
          </div>

          <div className="text-ash/80">
            &copy; {new Date().getFullYear()} NODUS LABS. ALL RIGHTS RESERVED.
          </div>
        </div>
      </div>
    </footer>
  );
}
