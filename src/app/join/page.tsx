import React from "react";
import type { Metadata } from "next";
import { JoinPageClient } from "@/components/JoinPageClient";

export const metadata: Metadata = {
  title: "Join & Collaborate",
  description:
    "Work with Nodus Labs on Phase 01 open-source 1-bit LLM quantization and compiler tools for microcontrollers, plus our upcoming FPGA and Basaltium roadmap.",
  alternates: {
    canonical: "/join",
  },
  openGraph: {
    title: "Join & Collaborate | Nodus Labs",
    description:
      "Open engineering roles and research collaborations on 1-bit LLM quantization, compilers, FPGA, and edge hardware.",
    url: "/join",
    type: "website",
  },
};

export default function JoinPage() {
  return <JoinPageClient />;
}
