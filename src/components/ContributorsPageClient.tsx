"use client";

import React from "react";
import Link from "next/link";
import type { ContributorEntry } from "@/lib/contributors";
import { Navbar } from "./Navbar";
import { SpatialBackground } from "./SpatialBackground";
import { Footer } from "./Footer";
import { AcademicSupportNotice } from "./AcademicSupportNotice";
import { ContributorsExperience } from "./ContributorsExperience";
import { useLanguage } from "./LanguageProvider";

interface ContributorsPageClientProps {
  initialContributors: ContributorEntry[];
}

export function ContributorsPageClient({
  initialContributors,
}: ContributorsPageClientProps) {
  const { t } = useLanguage();
  const c = t.contributors;

  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          <section className="hero-studio-glow relative pt-8 pb-8 sm:pt-14 sm:pb-10">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="mb-7 flex items-center gap-2 border-b border-hairline pb-3.5 text-xs text-ash sm:mb-9 sm:pb-4">
                <Link
                  href="/"
                  className="font-medium text-ash transition-colors hover:text-copper"
                >
                  ← {t.nav.overview}
                </Link>
                <span className="text-hairline">/</span>
                <span className="font-mono text-silkscreen">
                  {c.breadcrumbCurrent}
                </span>
              </div>

              <div className="max-w-3xl">
                <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                  {c.eyebrow}
                </p>
                <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl">
                  {c.title}
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-ash sm:mt-5 sm:text-[17px]">
                  {c.description}
                </p>
              </div>

              <AcademicSupportNotice variant="card" className="mt-7 sm:mt-8" />
            </div>
          </section>

          <ContributorsExperience initialContributors={initialContributors} />
        </main>

        <Footer />
      </div>
    </div>
  );
}
