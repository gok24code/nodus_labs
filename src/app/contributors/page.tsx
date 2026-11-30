import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SpatialBackground } from "@/components/SpatialBackground";
import { Footer } from "@/components/Footer";
import { ContributorsExperience } from "@/components/ContributorsExperience";
import { listContributors } from "@/lib/contributors-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contributors & Global Network",
  description:
    "Explore the live global network of verified Nodus Labs participants, hardware organizations, and core Basaltium (BSL-01) engineering contributors.",
  alternates: {
    canonical: "/contributors",
  },
  openGraph: {
    title: "Contributors & Global Network | Nodus Labs",
    description:
      "Verified organizations and core team contributors building Basaltium (BSL-01) hardwired Edge AI silicon.",
    url: "/contributors",
    type: "website",
  },
};

export default async function ContributorsPage() {
  const contributors = await listContributors();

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
                  ← Overview
                </Link>
                <span className="text-hairline">/</span>
                <span className="font-mono text-silkscreen">
                  Contributors Network
                </span>
              </div>

              <div className="max-w-3xl">
                <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                  Nodus Labs / Global Network
                </p>
                <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl">
                  Global BSL-01 contributors &amp; core team.
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-ash sm:mt-5 sm:text-[17px]">
                  Verified participating organizations and core Nodus Labs
                  builders advancing Basaltium (
                  <span className="font-mono text-sm text-silkscreen">BSL-01</span>
                  ) hardwired Edge AI silicon across global engineering hubs.
                </p>
              </div>
            </div>
          </section>

          <ContributorsExperience initialContributors={contributors} />
        </main>

        <Footer />
      </div>
    </div>
  );
}
