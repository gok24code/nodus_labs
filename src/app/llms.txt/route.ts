import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();

  const content = `# Nodus Labs

> Nodus Labs builds dedicated hardwired Edge AI silicon and vertically integrated embedded hardware. Our flagship silicon, Basaltium (BSL-01), permanently fuses trained neural network weights into silicon logic—eliminating external VRAM bottlenecks for sub-millisecond latency under passive thermal budgets.

## Core Pages
- [Executive Overview](${siteUrl}/): High-level overview of Nodus Labs, Basaltium (BSL-01), business value, real-world edge applications, and partner/investor contact.
- [Technical Architecture & Datasheet](${siteUrl}/technical): Interactive 3D BSL-01 die teardown, NODUS-CC model-to-silicon estimator, Memory Wall oscilloscope benchmarks, 5-layer CAD stackups, and full QFN-64 pinout specs.
- [Join & Collaborate](${siteUrl}/join): Open engineering tracks (RTL/FPGA, Embedded/Compiler, High-Speed PCB, Edge ML) and research collaborations with Nodus Labs.

## Flagship Product: Basaltium (BSL-01)
- Part Number: BSL-01
- Category: Hardwired Edge AI Silicon
- External Memory: 0 MB external VRAM (no off-die DRAM controller)
- Latency: < 1.0 ms deterministic, cycle-exact execution (zero cache-miss jitter)
- Power Envelope: 0.8 W – 2.5 W passive cooling (100% fanless)
- Numeric Precision: Mixed INT4 / INT8 / Binary-Ternary fused MAC
- Package: 64-Lead Matte QFN, 9×9 mm (0.5 mm pitch)
- Target Applications: Autonomous drones & robotics, high-speed factory vision, 10 kHz motor/vibration anomaly detection, air-gapped field sensing.

## Vertical Capabilities
1. High-Speed Multi-Layer PCB Engineering (4–14 layer HDI, ENIG)
2. Component & System-on-Module (SoM) Manufacturing (45×45 mm industrial modules)
3. Custom Silicon & FPGA Prototyping (RTL-to-GDSII hardwired architecture)
4. Bare-Metal Firmware & NODUS-CC Compiler (ONNX/PyTorch lowering, < 64 KB SRAM)
5. Turnkey Integrated Systems (IP67 CNC aluminum fanless enclosures)

## Machine-Readable Discovery
- [Full Technical Index](${siteUrl}/llms-full.txt): Complete structured specification, benchmark numbers, and deliverables for AI systems.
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
