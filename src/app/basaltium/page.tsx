import React from "react";
import type { Metadata } from "next";
import { BasaltiumBlurredPreview } from "@/components/BasaltiumBlurredPreview";

export const metadata: Metadata = {
  title: "Basaltium Silicon (Phase 03 — Coming Soon)",
  description:
    "Phase 03 of Nodus Labs: Basaltium dedicated Edge AI silicon roadmap following Phase 01 open-source quantization and Phase 02 FPGA demos. Coming soon.",
  alternates: {
    canonical: "/basaltium",
  },
};

export default function BasaltiumPage() {
  return <BasaltiumBlurredPreview />;
}
