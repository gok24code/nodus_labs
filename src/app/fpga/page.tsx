import React from "react";
import type { Metadata } from "next";
import { FpgaDemosClient } from "@/components/FpgaDemosClient";

export const metadata: Metadata = {
  title: "FPGA Demos (Phase 02 — Coming Soon)",
  description:
    "Phase 02 of Nodus Labs: FPGA hardware demos bridging our open-source Model Quantizer & Nodus Compiler toward Basaltium silicon. Coming soon.",
  alternates: {
    canonical: "/fpga",
  },
};

export default function FpgaPage() {
  return <FpgaDemosClient />;
}
