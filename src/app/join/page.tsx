import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SpatialBackground } from "@/components/SpatialBackground";
import { JoinApplicationSection } from "@/components/JoinApplicationSection";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Join & Collaborate",
  description:
    "Work with Nodus Labs on Basaltium (BSL-01) hardwired Edge AI silicon, FPGA/RTL design, bare-metal compilers, and high-speed embedded hardware.",
  alternates: {
    canonical: "/join",
  },
  openGraph: {
    title: "Join & Collaborate | Nodus Labs",
    description:
      "Open engineering roles and research collaborations on Basaltium (BSL-01) silicon, compilers, and embedded hardware.",
    url: "/join",
    type: "website",
  },
};

const PRINCIPLES = [
  {
    title: "Direct ownership",
    detail:
      "Small engineering team where each person owns real silicon blocks, boards, or compiler passes from prototype to bring-up.",
  },
  {
    title: "Full-stack hardware",
    detail:
      "Work across RTL, FPGA bitstreams, multi-layer PCBs, and quantized ML models without artificial walls between teams.",
  },
  {
    title: "Open to builders",
    detail:
      "Whether you are looking for a core role or a focused research collaboration on BSL-01, we read every technical note.",
  },
];

export default function JoinPage() {
  return (
    <div id="top" className="relative min-h-screen bg-obsidian text-silkscreen">
      <SpatialBackground />

      <div className="relative z-10">
        <Navbar />

        <main>
          {/* HERO */}
          <section className="hero-studio-glow relative pt-12 pb-16 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="mb-10 flex items-center gap-2 border-b border-hairline pb-4 text-xs text-ash">
                <Link
                  href="/"
                  className="font-medium text-ash transition-colors hover:text-copper"
                >
                  ← Overview
                </Link>
                <span className="text-hairline">/</span>
                <span className="font-mono text-silkscreen">
                  Join &amp; Collaborate
                </span>
              </div>

              <div className="max-w-3xl">
                <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                  Nodus Labs / Careers &amp; Collaborations
                </p>
                <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-silkscreen sm:text-5xl">
                  Build hardwired silicon from first principles.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-[1.65] text-ash sm:text-[17px]">
                  We are assembling a small group of silicon engineers,
                  compiler builders, PCB designers, and research collaborators
                  working on Basaltium (
                  <span className="font-mono text-sm text-silkscreen">BSL-01</span>
                  ). If you enjoy turning math directly into physical hardware,
                  we would like to hear from you.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#apply"
                    className="rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110"
                  >
                    Apply or collaborate
                  </a>
                  <Link
                    href="/technical"
                    className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper"
                  >
                    <span>Review BSL-01 architecture</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              {/* Clean 3-Column Principles Strip */}
              <div className="mt-16 grid grid-cols-1 divide-y divide-hairline border-y border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
                {PRINCIPLES.map((item, idx) => (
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
