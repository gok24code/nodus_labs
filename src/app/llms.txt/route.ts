import { NextResponse } from "next/server";
import {
  getSiteUrl,
  NODUS_COMPILER_PAPER_URL,
  NODUS_COMPILER_REPO_URL,
} from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();

  const content = `# Nodus Labs

> Nodus Labs is building Edge AI in three phases—starting with an Apache 2.0 open-source Model Quantizer & Nodus Compiler that rehabilitates pre-trained FP16/FP32 models into 1.58-bit ternary ({-1, 0, +1}) via block-diagonal FWHT and Hessian-GPTQ and compiles them into zero-libc freestanding C99 for microcontrollers, followed by FPGA hardware demos and future Basaltium silicon.

## Academic Support
- This project is academically supported by the Department of Computer Engineering, Faculty of Technology, Isparta University of Applied Sciences (Isparta Uygulamalı Bilimler Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü).

## Three-Phase Roadmap
1. **Phase 01 — Model Quantizer & Nodus Compiler (Active · Apache 2.0 Open-Source)** ([${siteUrl}/compiler](${siteUrl}/compiler)):
   - Public GitHub repository (Apache 2.0): [${NODUS_COMPILER_REPO_URL}](${NODUS_COMPILER_REPO_URL}).
   - Full research report PDFs (localized by site language):
     - English: [${siteUrl}${NODUS_COMPILER_PAPER_URL}](${siteUrl}${NODUS_COMPILER_PAPER_URL})
     - Turkish (Original): [${siteUrl}/docs/nodus_documentary.pdf](${siteUrl}/docs/nodus_documentary.pdf)
     - Also available in DE, ES, FR, ZH, JA, KO at \`/docs/nodus_documentary_<locale>.pdf\`.
   - Post-Training Quantization (PTQ) rehabilitation without retraining: pure Python .safetensors/.onnx loader, block-diagonal Sylvester FWHT outlier spreading (kurtosis 197.40 -> 2.97, +2.56 effective INT8 bits), Lloyd-Max optimal threshold, Cholesky-Schur 1.58-bit Hessian-GPTQ, and closed-form optimal scale (0.9781 cosine similarity & 14.22 dB SNR under severe 75x/55x activation and 18x weight outliers; +13.86 dB over naive 1.58-bit RTN; 0.00017 unseen generalization gap).
   - Emits 2-bit packed, 32-byte aligned .nodus v1 binaries (~16x FP32 / ~8x FP16 compression) executed by a zero-dependency freestanding C99 runtime (<stdint.h> & <stddef.h> only, no libc, no malloc, static NodusArena SRAM, multiplication-free int32 add/sub inner loop proven overflow-safe up to d_in <= 16,909,320, 0.0 max IEEE-754 diff vs Python simulator).
2. **Phase 02 — FPGA Hardware Demos (Coming Soon)** ([${siteUrl}/fpga](${siteUrl}/fpga)):
   - Programming FPGA boards using Nodus Labs' 1.58-bit ternary compilation methods as the hardware bridge toward custom silicon.
3. **Phase 03 — Basaltium Silicon (Coming Soon)** ([${siteUrl}/basaltium](${siteUrl}/basaltium)):
   - Dedicated Edge AI silicon roadmap built on the quantization, compiler, and FPGA proof points of Phases 01 and 02.

## Core Pages
- [Overview](${siteUrl}/): Three-phase roadmap, active Phase 01 overview, and direct contact.
- [Phase 01: Quantizer & Compiler](${siteUrl}/compiler): Verified 1.58-bit PTQ architecture, ablation benchmarks, GitHub repo, and research report PDF.
- [Nodus Compiler Research Report (PDF)](${siteUrl}${NODUS_COMPILER_PAPER_URL}): Complete 9-page academic paper, mathematical theorems, code verification audit, and 10-seed ablation study.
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
