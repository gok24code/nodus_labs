"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "./Navbar";
import { SpatialBackground } from "./SpatialBackground";
import { JoinApplicationSection } from "./JoinApplicationSection";
import { Footer } from "./Footer";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { useLanguage } from "./LanguageProvider";

export function JoinPageClient() {
  const { t } = useLanguage();
  const j = t.join;

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          <section className="hero-studio-glow relative pt-8 pb-14 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="mb-7 flex items-center gap-2 border-b border-hairline pb-3.5 text-xs text-ash sm:mb-10 sm:pb-4">
                <Link
                  href="/"
                  className="font-medium text-ash transition-colors hover:text-copper"
                >
                  ← {t.nav.overview}
                </Link>
                <span className="text-hairline">/</span>
                <span className="font-mono text-silkscreen">
                  {j.breadcrumbCurrent}
                </span>
              </div>

              <div className="max-w-3xl">
                <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                  {j.eyebrow}
                </p>
                <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl">
                  {j.title}
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-ash sm:mt-5 sm:text-[17px]">
                  {j.description}
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <a
                    href="#apply"
                    className="inline-flex w-full items-center justify-center rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                  >
                    {j.primaryCta}
                  </a>
                  <Link
                    href="/compiler"
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                  >
                    <span>{j.secondaryCta}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <AcademicSupportNotice variant="inline" className="mt-10 sm:mt-12" />

              <div className="mt-8 grid grid-cols-1 divide-y divide-hairline border-y border-hairline sm:mt-10 md:grid-cols-3 md:divide-x md:divide-y-0">
                {j.principles.map((item, idx) => (
                  <div
                    key={item.title}
                    className={`py-7 md:px-6 ${
                      idx === 0 ? "md:pl-0" : idx === 2 ? "md:pr-0" : ""
                    }`}
                  >
                    <h2 className="text-sm font-semibold text-silkscreen">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-ash sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <JoinApplicationSection />
        </main>

        <Footer />
      </div>
    </div>
  );
}
