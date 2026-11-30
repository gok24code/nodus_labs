import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-obsidian">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-8 md:flex-row md:items-start">
          <div>
            <Link href="/" aria-label="Nodus Labs Home">
              <BrandLogo size={24} />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ash">
              Hardwired Edge AI silicon and embedded hardware systems. Home of
              Basaltium (<span className="font-mono text-xs text-silkscreen">BSL-01</span>).
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-ash sm:flex sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-3"
          >
            <Link href="/" className="py-1 transition-colors hover:text-silkscreen">
              Overview
            </Link>
            <Link href="/technical" className="py-1 transition-colors hover:text-silkscreen">
              Technical Details
            </Link>
            <Link
              href="/technical#architecture"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              Architecture
            </Link>
            <a
              href="/datasheet/bsl-01.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              BSL-01 PDF ↗
            </a>
            <Link
              href="/join"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              Join Us
            </Link>
            <Link
              href="/contributors"
              className="py-1 transition-colors hover:text-silkscreen"
            >
              Contributors
            </Link>
            <Link
              href="/#contact"
              className="py-1 font-medium text-copper transition-opacity hover:opacity-80"
            >
              Partner With Us
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-ash sm:flex-row sm:items-center">
          <span className="font-mono text-silkscreen">
            Basaltium BSL-01
          </span>
          <div>
            &copy; {new Date().getFullYear()} Nodus Labs. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
