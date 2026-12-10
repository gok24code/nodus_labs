import React from "react";
import type { Metadata } from "next";
import { CompilerShowcase } from "@/components/CompilerShowcase";

export const metadata: Metadata = {
  title: "Model Quantizer & Nodus Compiler (Phase 01 · Apache 2.0)",
  description:
    "Phase 01 open-source (Apache 2.0) PTQ compiler by Nodus Labs: 1.58-bit ternary ({-1, 0, +1}) rehabilitation via block-diagonal FWHT and Hessian-GPTQ, compiling to 2-bit packed .nodus binaries (~16x FP32) and zero-libc freestanding C99 for microcontrollers.",
  alternates: {
    canonical: "/compiler",
  },
  openGraph: {
    title: "Model Quantizer & Nodus Compiler (Apache 2.0) | Nodus Labs",
    description:
      "Apache 2.0 open-source 1.58-bit ternary PTQ compiler (Block FWHT + Lloyd-Max + Hessian-GPTQ) emitting zero-libc freestanding C99 for microcontrollers.",
    url: "/compiler",
    type: "website",
  },
};

export default function CompilerPage() {
  return <CompilerShowcase />;
}
