"use client";

import React, { useState } from "react";
import { BrandLogo } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "#architecture", code: "01", label: "ARCHITECTURE" },
  { href: "#ecosystem", code: "02", label: "ECOSYSTEM" },
  { href: "#hardware", code: "03", label: "HARDWARE" },
  { href: "#initiate", code: "04", label: "MANIFESTO" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-obsidian/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex items-center focus-visible:outline-1 focus-visible:outline-copper"
          aria-label="Nodus Labs Home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size={28} />
        </a>

        {/* Center Monospace Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-ash transition-colors hover:text-silkscreen"
            >
              <span className="text-[10px] text-ash/55 transition-colors group-hover:text-copper">
                {item.code}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* Right Controls: Theme Switcher + Sharp Bordered CTAs */}
        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          <a
            href="#hardware"
            className="border border-hairline bg-carbon px-3.5 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-silkscreen transition-colors hover:border-copper hover:text-copper"
          >
            SPEC SHEET
          </a>
          <a
            href="#initiate"
            className="border border-copper bg-copper/10 px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-copper transition-colors hover:bg-copper hover:text-white"
          >
            PARTNER
          </a>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center gap-2 border border-hairline bg-carbon px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-silkscreen transition-colors hover:border-copper"
          >
            <span>{mobileOpen ? "CLOSE" : "MENU"}</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              className="text-copper"
            >
              {mobileOpen ? (
                <path
                  d="M2 2L12 12M12 2L2 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              ) : (
                <path
                  d="M1 3.5H13M1 7H13M1 10.5H13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Instant Slide-Down Mobile Menu (Zero Lag) */}
      <div
        id="mobile-nav-panel"
        className={`overflow-hidden border-t border-hairline bg-carbon md:hidden ${
          mobileOpen ? "block" : "hidden"
        }`}
      >
        <nav aria-label="Mobile" className="mx-auto max-w-7xl divide-y divide-hairline px-4">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between py-3.5 font-mono text-xs tracking-[0.12em] text-silkscreen transition-colors hover:text-copper"
            >
              <span>
                <span className="mr-2.5 text-ash">{item.code} {"//"}</span>
                {item.label}
              </span>
              <span className="text-ash" aria-hidden="true">
                -&gt;
              </span>
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2.5 py-4">
            <a
              href="#hardware"
              onClick={() => setMobileOpen(false)}
              className="border border-hairline bg-obsidian px-3 py-2.5 text-center font-mono text-[11px] tracking-[0.12em] text-silkscreen"
            >
              SPEC SHEET
            </a>
            <a
              href="#initiate"
              onClick={() => setMobileOpen(false)}
              className="border border-copper bg-copper px-3 py-2.5 text-center font-mono text-[11px] font-semibold tracking-[0.12em] text-white"
            >
              PARTNER
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
