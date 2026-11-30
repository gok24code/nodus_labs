"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

const HOME_LINKS = [
  { href: "/#overview", label: "Why Basaltium" },
  { href: "/#basaltium", label: "Capabilities" },
  { href: "/#applications", label: "Applications" },
  { href: "/contributors", label: "Contributors" },
  { href: "/technical", label: "Technical Details", isTechnical: true },
];

const TECHNICAL_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/technical#compiler-lab", label: "Compiler Lab" },
  { href: "/technical#architecture", label: "Architecture" },
  { href: "/technical#hardware", label: "BSL-01 Specs" },
  { href: "/contributors", label: "Contributors" },
];

const JOIN_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/technical", label: "Technical Details" },
  { href: "/contributors", label: "Contributors" },
  { href: "/join#apply", label: "Apply" },
];

const CONTRIBUTORS_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/technical", label: "Technical Details" },
  { href: "/join", label: "Join Us" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isTechnicalPage = pathname?.startsWith("/technical");
  const isJoinPage = pathname?.startsWith("/join");
  const isContributorsPage = pathname?.startsWith("/contributors");
  const navLinks = isTechnicalPage
    ? TECHNICAL_LINKS
    : isJoinPage
      ? JOIN_LINKS
      : isContributorsPage
        ? CONTRIBUTORS_LINKS
        : HOME_LINKS;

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
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-obsidian/82 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:gap-6 sm:px-8 lg:gap-8 lg:px-10">
        {/* Left: Clean Brand Wordmark with Breathing Room */}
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
          className="hidden items-center gap-8 lg:flex xl:gap-11"
        >
          {navLinks.map((item) => {
            const highlighted = Boolean("isTechnical" in item && item.isTechnical);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] transition-colors ${
                  highlighted
                    ? "inline-flex items-center gap-1.5 text-copper hover:opacity-80"
                    : "text-ash hover:text-silkscreen"
                }`}
              >
                <span>{item.label}</span>
                {highlighted && (
                  <span aria-hidden="true" className="text-xs">
                    →
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-3.5 lg:flex">
          <ThemeToggle compact />
          <Link
            href={isTechnicalPage ? "/technical#initiate" : "/#contact"}
            className="whitespace-nowrap rounded-full bg-copper px-5 py-2 text-[13px] font-medium text-white shadow-xs transition-all hover:brightness-110"
          >
            Partner With Us
          </Link>
        </div>

        {/* Mobile & Tablet Controls (< lg) */}
        <div className="flex items-center gap-2 sm:gap-2.5 lg:hidden">
          <ThemeToggle compact />
          <Link
            href={isTechnicalPage ? "/technical#initiate" : "/#contact"}
            className="hidden whitespace-nowrap rounded-full bg-copper px-4 py-2 text-xs font-medium text-white transition-all hover:brightness-110 md:inline-flex"
          >
            Partner With Us
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-hairline bg-carbon px-3.5 py-2 text-xs font-medium text-silkscreen transition-colors hover:bg-subtle"
          >
            <span>{mobileOpen ? "Close" : "Menu"}</span>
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
        className={`max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-hairline bg-carbon/96 backdrop-blur-xl lg:hidden ${
          mobileOpen ? "block" : "hidden"
        }`}
      >
        <nav aria-label="Mobile" className="mx-auto max-w-7xl divide-y divide-hairline px-4 py-1 sm:px-8">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] items-center justify-between py-3.5 text-sm font-medium text-silkscreen transition-colors hover:text-copper"
            >
              <span>{item.label}</span>
              <span className="text-ash" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
          <a
            href="/datasheet/bsl-01.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="flex min-h-[48px] items-center justify-between py-3.5 text-sm font-medium text-copper transition-opacity hover:opacity-80"
          >
            <span>BSL-01 Datasheet (PDF)</span>
            <span aria-hidden="true">↗</span>
          </a>
          <div className="grid grid-cols-1 gap-2.5 py-4 min-[380px]:grid-cols-2">
            <Link
              href={isTechnicalPage ? "/" : "/technical"}
              onClick={() => setMobileOpen(false)}
              className="rounded-full border border-hairline bg-subtle px-4 py-2.5 text-center text-xs font-medium text-silkscreen"
            >
              {isTechnicalPage ? "Overview" : "Technical Details"}
            </Link>
            <Link
              href={isTechnicalPage ? "/technical#initiate" : "/#contact"}
              onClick={() => setMobileOpen(false)}
              className="rounded-full bg-copper px-4 py-2.5 text-center text-xs font-medium text-white"
            >
              Partner With Us
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
