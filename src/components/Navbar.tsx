"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo, GitHubIcon } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLanguage } from "./LanguageProvider";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { NODUS_COMPILER_REPO_URL } from "@/lib/site";

interface NavItem {
  href: string;
  label: string;
  badge?: string;
  badgeTone?: "live" | "soon";
  activeMatch: (pathname: string) => boolean;
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() || "/";
  const { t } = useLanguage();

  const navLinks: NavItem[] = [
    {
      href: "/compiler",
      label: t.nav.phase1,
      badge: t.nav.liveTag,
      badgeTone: "live",
      activeMatch: (p) => p.startsWith("/compiler"),
    },
    {
      href: "/fpga",
      label: t.nav.phase2,
      badge: t.nav.soonTag,
      badgeTone: "soon",
      activeMatch: (p) => p.startsWith("/fpga"),
    },
    {
      href: "/basaltium",
      label: t.nav.phase3,
      badge: t.nav.soonTag,
      badgeTone: "soon",
      activeMatch: (p) => p.startsWith("/basaltium") || p.startsWith("/technical"),
    },
    {
      href: "/contributors",
      label: t.nav.contributors,
      activeMatch: (p) => p.startsWith("/contributors"),
    },
    {
      href: "/join",
      label: t.nav.join,
      activeMatch: (p) => p.startsWith("/join"),
    },
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-obsidian/86 backdrop-blur-2xl">
      <AcademicSupportNotice variant="topbar" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:gap-5 sm:px-8 lg:gap-6 lg:px-10">
        {/* Left: Brand Wordmark */}
        <Link
          href="/"
          className="inline-flex shrink-0 items-center rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-copper"
          aria-label="Nodus Labs Home"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size={24} />
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {navLinks.map((item) => {
            const isActive = item.activeMatch(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13.5px] font-medium tracking-[-0.01em] transition-colors ${
                  isActive
                    ? "text-copper"
                    : item.badgeTone === "soon"
                      ? "text-ash/80 hover:text-silkscreen"
                      : "text-ash hover:text-silkscreen"
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-medium leading-none ${
                      item.badgeTone === "live"
                        ? "bg-litho/12 text-litho"
                        : "border border-hairline bg-subtle text-ash"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Desktop Controls */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <a
            href={NODUS_COMPILER_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nodus Compiler on GitHub (Apache 2.0)"
            title="Nodus Compiler — GitHub (Apache 2.0)"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-carbon px-3 text-xs font-medium text-silkscreen transition-colors hover:border-copper/50 hover:text-copper"
          >
            <GitHubIcon size={15} />
            <span>{t.nav.github}</span>
          </a>
          <LanguageSwitcher compact />
          <ThemeToggle compact />
          <Link
            href="/#contact"
            className="whitespace-nowrap rounded-full bg-copper px-4 py-2 text-[13px] font-medium text-white shadow-xs transition-all hover:brightness-110"
          >
            {t.nav.partnerCta}
          </Link>
        </div>

        {/* Mobile & Tablet Controls (< lg) */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-hairline bg-carbon px-3 py-1.5 text-xs font-medium text-silkscreen transition-colors hover:bg-subtle"
          >
            <span>{mobileOpen ? t.nav.close : t.nav.menu}</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              className="text-ash"
            >
              {mobileOpen ? (
                <path
                  d="M2.5 2.5L11.5 11.5M11.5 2.5L2.5 11.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M2 4H12M2 7H12M2 10H12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      <div
        id="mobile-nav-panel"
        className={`max-h-[calc(100dvh-96px)] overflow-y-auto border-t border-hairline bg-carbon/96 backdrop-blur-xl lg:hidden ${
          mobileOpen ? "block" : "hidden"
        }`}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto max-w-7xl divide-y divide-hairline px-4 py-1 sm:px-8"
        >
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex min-h-[48px] items-center justify-between py-3.5 text-sm font-medium text-silkscreen transition-colors hover:text-copper"
          >
            <span>{t.nav.overview}</span>
            <span className="text-ash" aria-hidden="true">
              →
            </span>
          </Link>
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] items-center justify-between gap-2 py-3.5 text-sm font-medium text-silkscreen transition-colors hover:text-copper"
            >
              <span className="flex items-center gap-2">
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
                      item.badgeTone === "live"
                        ? "bg-litho/12 text-litho"
                        : "border border-hairline bg-subtle text-ash"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="text-ash" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
          <div className="grid grid-cols-1 gap-2.5 py-4 min-[380px]:grid-cols-2">
            <a
              href={NODUS_COMPILER_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline bg-subtle px-4 py-2.5 text-center text-xs font-medium text-silkscreen transition-colors hover:border-copper/50 hover:text-copper"
            >
              <GitHubIcon size={14} />
              <span>{t.nav.github} (Apache 2.0)</span>
            </a>
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-full bg-copper px-4 py-2.5 text-center text-xs font-medium text-white"
            >
              {t.nav.partnerCta}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
