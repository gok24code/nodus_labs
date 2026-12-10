import { NextResponse } from "next/server";
import {
  APPLICATION_CASES,
  ARCHITECTURE_WORKLOADS,
  BSL01_CALLOUTS,
  ECOSYSTEM_PILLARS,
  HARDWARE_LINEUP,
} from "@/lib/data";
import { getSiteUrl } from "@/lib/site";

export async function GET() {
  const siteUrl = getSiteUrl();
  const flagship = HARDWARE_LINEUP[0];

  const lines: string[] = [
    `# Nodus Labs — Complete Technical Index`,
    ``,
    `Canonical URL: ${siteUrl}`,
    `Technical Documentation: ${siteUrl}/technical`,
    ``,
    `## Company Summary`,
    `Nodus Labs designs application-specific hardwired Edge AI silicon and vertically integrated embedded hardware systems. By permanently baking quantized neural network weights into silicon logic, Nodus Labs eliminates the von Neumann memory wall (0 MB external VRAM), enabling sub-millisecond deterministic inference under 2.5 W passive cooling.`,
    ``,
    `## Academic Support`,
    `This project is academically supported by the Department of Computer Engineering, Faculty of Technology, Isparta University of Applied Sciences (Isparta Uygulamalı Bilimler Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü).`,
    ``,
    `## Flagship Silicon: ${flagship.name} (${flagship.partNumber})`,
    `- Status: ${flagship.status}`,
    `- Revision: ${flagship.revision}`,
    `- Form Factor: ${flagship.formFactor}`,
    `- Summary: ${flagship.description}`,
    ``,
    `### Technical Parameters`,
    ...flagship.parameters.map((p) => `- ${p.label}: ${p.value}`),
    ``,
    `### Die Subsystems & Pinout`,
    ...BSL01_CALLOUTS.map(
      (c) => `- ${c.label} (${c.code} · ${c.pinRange}): ${c.spec} — ${c.summary}`
    ),
    ``,
    `### Architecture Benchmarks (Legacy Edge GPU vs BSL-01)`,
    ...ARCHITECTURE_WORKLOADS.flatMap((w) => [
      `- ${w.title}:`,
      `  - Legacy GPU: ${w.legacy.vram}, ${w.legacy.power}, ${w.legacy.latency}, ${w.legacy.fetchEnergyPct}% energy lost on off-die data movement`,
      `  - BSL-01: ${w.bsl01.vram}, ${w.bsl01.power}, ${w.bsl01.latency}, ${w.bsl01.computeEnergyPct}% pure on-die compute`,
    ]),
    ``,
    `### Vertically Integrated Hardware Stack`,
    ...ECOSYSTEM_PILLARS.flatMap((p) => [
      `- ${p.index}. ${p.title} (${p.code}): ${p.summary}`,
      ...p.deliverables.map((d) => `  - ${d}`),
    ]),
    ``,
    `### Target Edge Applications`,
    ...APPLICATION_CASES.map(
      (a) => `- ${a.title} (${a.category}): ${a.summary} [${a.metric} — ${a.metricLabel}]`
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
