import React from "react";
import type { Metadata } from "next";
import { CompilerShowcase } from "@/components/CompilerShowcase";

export const metadata: Metadata = {
  title: "Model Quantizer & Nodus Compiler (Phase 01 · Apache 2.0)",
  description:
    "Phase 01 open-source (Apache 2.0) initiative by Nodus Labs: custom LLM downscaling and 1-bit quality-preserving quantization targeting TensorFlow Lite on microcontrollers. Available on GitHub.",
  alternates: {
    canonical: "/compiler",
  },
  openGraph: {
    title: "Model Quantizer & Nodus Compiler (Apache 2.0) | Nodus Labs",
    description:
      "Apache 2.0 open-source LLM downscaling and 1-bit quantization for TensorFlow Lite and microcontrollers on GitHub.",
    url: "/compiler",
    type: "website",
  },
};

export default function CompilerPage() {
  return <CompilerShowcase />;
}
