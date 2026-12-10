"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo, GitHubIcon } from "./BrandMark";
import { useLanguage } from "./LanguageProvider";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { NODUS_COMPILER_REPO_URL } from "@/lib/site";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-hairline bg-obsidian">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-8 md:flex-row md:items-start">
          <div>
            <Link href="/" aria-label="Nodus Labs Home">
              <BrandLogo size={24} />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">
              {t.footer.tagline}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-ash sm:flex sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-3"
          >
            <Link
              href="/"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.overview}
            </Link>
            <Link
              href="/compiler"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.phase1}
            </Link>
            <Link
              href="/fpga"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.phase2}
            </Link>
            <Link
              href="/basaltium"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.phase3}
            </Link>
            <Link
              href="/join"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.join}
            </Link>
            <Link
              href="/contributors"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              {t.nav.contributors}
            </Link>
            <a
              href={NODUS_COMPILER_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-1 transition-colors hover:text-silkscreen"
            >
              <GitHubIcon size={14} />
              <span>{t.nav.github}</span>
            </a>
            <Link
              href="/#contact"
              className="py-1 font-medium text-copper transition-opacity hover:opacity-80"
            >
              {t.nav.partnerCta}
            </Link>
          </nav>
        </div>

        <AcademicSupportNotice variant="card" className="mt-6" />

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-ash sm:flex-row sm:items-center">
          <span className="font-mono text-silkscreen">
            {t.footer.roadmapBadge}
          </span>
          <div>
            &copy; {new Date().getFullYear()} {t.footer.rights}
          </div>
        </div>
      </div>
    </footer>
  );
}
