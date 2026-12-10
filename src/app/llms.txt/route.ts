import { NextResponse } from "next/server";
import { getSiteUrl, NODUS_COMPILER_REPO_URL } from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();

  const content = `# Nodus Labs

> Nodus Labs is building Edge AI in three phases—starting with an Apache 2.0 open-source Model Quantizer & Nodus Compiler targeting 1-bit quality-preserving LLM compression for TensorFlow Lite on microcontrollers, followed by FPGA hardware demos and future Basaltium silicon.

## Academic Support
- This project is academically supported by the Department of Computer Engineering, Faculty of Technology, Isparta University of Applied Sciences (Isparta Uygulamalı Bilimler Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü).

## Three-Phase Roadmap
1. **Phase 01 — Model Quantizer & Nodus Compiler (Active · Apache 2.0 Open-Source)** ([${siteUrl}/compiler](${siteUrl}/compiler)):
   - Public GitHub repository (Apache 2.0): [${NODUS_COMPILER_REPO_URL}](${NODUS_COMPILER_REPO_URL}).
   - Uses custom Nodus downscaling methods to compress LLMs down to 1-bit without losing quality.
   - Targets TensorFlow Lite compatibility to run language models on microcontrollers.
2. **Phase 02 — FPGA Hardware Demos (Coming Soon)** ([${siteUrl}/fpga](${siteUrl}/fpga)):
   - Programming FPGA boards using Nodus Labs' compilation methods as the hardware bridge toward custom silicon.
3. **Phase 03 — Basaltium Silicon (Coming Soon)** ([${siteUrl}/basaltium](${siteUrl}/basaltium)):
   - Dedicated Edge AI silicon roadmap built on the quantization, compiler, and FPGA proof points of Phases 01 and 02.

## Core Pages
- [Overview](${siteUrl}/): Three-phase roadmap, active Phase 01 overview, and direct contact.
- [Phase 01: Quantizer & Compiler](${siteUrl}/compiler): Vision, conceptual pipeline, and release status.
- [Phase 02: FPGA Demos](${siteUrl}/fpga): Coming soon preview.
- [Phase 03: Basaltium](${siteUrl}/basaltium): Coming soon preview.
- [Join & Collaborate](${siteUrl}/join): Open engineering tracks and research collaborations.
- [Contributors](${siteUrl}/contributors): Global contributors and core team network.

## Machine-Readable Discovery
- [WebMCP Manifest](${siteUrl}/.well-known/webmcp.json): Browser & agent tool discovery manifest.
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
