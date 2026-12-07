import React from "react";
import type { Metadata } from "next";
import { CompilerShowcase } from "@/components/CompilerShowcase";

export const metadata: Metadata = {
  title: "Model Quantizer & Nodus Compiler (Phase 01)",
  description:
    "Phase 01 open-source initiative by Nodus Labs: custom LLM downscaling and 1-bit quality-preserving quantization targeting TensorFlow Lite on microcontrollers.",
  alternates: {
    canonical: "/compiler",
  },
  openGraph: {
    title: "Model Quantizer & Nodus Compiler | Nodus Labs",
    description:
      "Open-source LLM downscaling and 1-bit quantization for TensorFlow Lite and microcontrollers.",
    url: "/compiler",
    type: "website",
  },
};

export default function CompilerPage() {
  return <CompilerShowcase />;
}
