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
          <section className="hero-studio-glow relative pt-8 pb-14 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-8">
              <div className="mb-7 flex items-center gap-2 border-b border-hairline pb-3.5 text-xs text-ash sm:mb-10 sm:pb-4">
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
                <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-silkscreen sm:mt-4 sm:text-5xl">
                  Build hardwired silicon from first principles.
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-ash sm:mt-5 sm:text-[17px]">
                  We are assembling a small group of silicon engineers,
                  compiler builders, PCB designers, and research collaborators
                  working on Basaltium (
                  <span className="font-mono text-sm text-silkscreen">BSL-01</span>
                  ). If you enjoy turning math directly into physical hardware,
                  we would like to hear from you.
                </p>

                <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <a
                    href="#apply"
                    className="inline-flex w-full items-center justify-center rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 sm:w-auto"
                  >
                    Apply or collaborate
                  </a>
                  <Link
                    href="/technical"
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-medium text-silkscreen transition-colors hover:text-copper sm:justify-start"
                  >
                    <span>Review BSL-01 architecture</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              {/* Clean 3-Column Principles Strip */}
              <div className="mt-12 grid grid-cols-1 divide-y divide-hairline border-y border-hairline sm:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0">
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
