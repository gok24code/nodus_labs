import {
  ARCHITECTURE_WORKLOADS,
  BSL01_CALLOUTS,
  ECOSYSTEM_PILLARS,
  HARDWARE_LINEUP,
  type HardwareItem,
} from "./data";
import { getSiteUrl } from "./site";

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN = 42;
const CONTENT_W = PAGE_W - MARGIN * 2;

type FontKey = "F1" | "F2" | "F3" | "F4";
// F1 = Helvetica, F2 = Helvetica-Bold, F3 = Courier, F4 = Courier-Bold

const RGB = {
  ink: "0.114 0.114 0.122", // #1D1D1F
  ash: "0.431 0.431 0.451", // #6E6E73
  faint: "0.55 0.55 0.58",
  white: "1 1 1",
  subtle: "0.961 0.961 0.969", // #F5F5F7
  panel: "0.98 0.98 0.988",
  darkBg: "0.078 0.078 0.086", // #141416
  darkSurface: "0.11 0.114 0.13",
  hairline: "0.86 0.86 0.88",
  hairlineStrong: "0.74 0.74 0.78",
  copper: "0 0.443 0.89", // #0071E3
  copperSoft: "0.929 0.961 0.996", // #EDF5FE
  litho: "0.086 0.475 0.294", // #16794B
  lithoSoft: "0.918 0.965 0.941", // #EAF6F0
  thermal: "0.788 0.165 0.165", // #C92A2A
  thermalSoft: "0.992 0.925 0.925", // #FDECEC
  titanium: "0.557 0.498 0.427", // #8E7F6D
} as const;

const WINANSI_MAP: Record<string, string> = {
  "–": "\\226",
  "—": "\\227",
  "•": "\\225",
  "·": "\\267",
  "°": "\\260",
  "±": "\\261",
  "²": "\\262",
  "µ": "\\265",
  "×": "\\327",
  "©": "\\251",
  "“": "\\223",
  "”": "\\224",
  "‘": "\\221",
  "’": "\\222",
  "Δ": "Delta ",
  "→": "->",
  "↔": "<->",
  "Ω": "Ohm",
  "≤": "<=",
  "≥": ">=",
  "✓": "OK",
};

function encodePdfText(input: string): string {
  let out = "";
  for (const ch of input) {
    if (ch === "(") {
      out += "\\(";
    } else if (ch === ")") {
      out += "\\)";
    } else if (ch === "\\") {
      out += "\\\\";
    } else if (WINANSI_MAP[ch]) {
      out += WINANSI_MAP[ch];
    } else {
      const code = ch.charCodeAt(0);
      if (code >= 32 && code <= 126) {
        out += ch;
      } else if (code >= 160 && code <= 255) {
        out += "\\" + code.toString(8).padStart(3, "0");
      } else {
        out += " ";
      }
    }
  }
  return out;
}

function estimateTextWidth(text: string, font: FontKey, size: number): number {
  const isMono = font === "F3" || font === "F4";
  if (isMono) {
    return text.length * size * 0.6;
  }
  const boldMult = font === "F2" ? 1.05 : 1.0;
  let units = 0;
  for (const ch of text) {
    if ("ilI1.,:;'|! ".includes(ch)) {
      units += 0.28;
    } else if ("mwMW@#%&".includes(ch)) {
      units += 0.82;
    } else if (ch >= "A" && ch <= "Z") {
      units += 0.66;
    } else {
      units += 0.52;
    }
  }
  return units * size * boldMult;
}

function wrapText(text: string, font: FontKey, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, font, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function f(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Lightweight top-down vector PDF page canvas builder.
 */
class PageCanvas {
  private ops: string[] = [];

  private y(topY: number): number {
    return PAGE_H - topY;
  }

  fillRect(x: number, topY: number, w: number, h: number, color: string) {
    this.ops.push(`${color} rg ${f(x)} ${f(this.y(topY + h))} ${f(w)} ${f(h)} re f`);
  }

  strokeRect(
    x: number,
    topY: number,
    w: number,
    h: number,
    color: string,
    lineWidth = 0.75
  ) {
    this.ops.push(
      `${f(lineWidth)} w ${color} RG ${f(x)} ${f(this.y(topY + h))} ${f(w)} ${f(h)} re S`
    );
  }

  fillAndStrokeRect(
    x: number,
    topY: number,
    w: number,
    h: number,
    fillColor: string,
    strokeColor: string,
    lineWidth = 0.75
  ) {
    this.ops.push(
      `${f(lineWidth)} w ${fillColor} rg ${strokeColor} RG ${f(x)} ${f(
        this.y(topY + h)
      )} ${f(w)} ${f(h)} re B`
    );
  }

  line(
    x1: number,
    topY1: number,
    x2: number,
    topY2: number,
    color: string,
    lineWidth = 0.75,
    dash?: string
  ) {
    const dashOp = dash ? `[${dash}] 0 d ` : "[] 0 d ";
    this.ops.push(
      `q ${dashOp}${f(lineWidth)} w ${color} RG ${f(x1)} ${f(this.y(topY1))} m ${f(x2)} ${f(
        this.y(topY2)
      )} l S Q`
    );
  }

  circle(cx: number, topCy: number, r: number, fillColor: string) {
    const k = 0.5522847498 * r;
    const cy = this.y(topCy);
    this.ops.push(
      `${fillColor} rg ` +
        `${f(cx + r)} ${f(cy)} m ` +
        `${f(cx + r)} ${f(cy + k)} ${f(cx + k)} ${f(cy + r)} ${f(cx)} ${f(cy + r)} c ` +
        `${f(cx - k)} ${f(cy + r)} ${f(cx - r)} ${f(cy + k)} ${f(cx - r)} ${f(cy)} c ` +
        `${f(cx - r)} ${f(cy - k)} ${f(cx - k)} ${f(cy - r)} ${f(cx)} ${f(cy - r)} c ` +
        `${f(cx + k)} ${f(cy - r)} ${f(cx + r)} ${f(cy - k)} ${f(cx + r)} ${f(cy)} c f`
    );
  }

  text(
    str: string,
    x: number,
    topBaselineY: number,
    opts: { font?: FontKey; size?: number; color?: string; align?: "left" | "right" | "center" } = {}
  ) {
    const font = opts.font ?? "F1";
    const size = opts.size ?? 10;
    const color = opts.color ?? RGB.ink;
    const align = opts.align ?? "left";
    let tx = x;
    if (align === "right") {
      tx = x - estimateTextWidth(str, font, size);
    } else if (align === "center") {
      tx = x - estimateTextWidth(str, font, size) / 2;
    }
    this.ops.push(
      `BT /${font} ${f(size)} Tf ${color} rg 1 0 0 1 ${f(tx)} ${f(this.y(topBaselineY))} Tm (${encodePdfText(
        str
      )}) Tj ET`
    );
  }

  paragraph(
    str: string,
    x: number,
    topStartBaselineY: number,
    maxWidth: number,
    opts: { font?: FontKey; size?: number; color?: string; lineHeight?: number } = {}
  ): number {
    const font = opts.font ?? "F1";
    const size = opts.size ?? 9.5;
    const color = opts.color ?? RGB.ash;
    const lineHeight = opts.lineHeight ?? size * 1.45;
    const lines = wrapText(str, font, size, maxWidth);
    let cy = topStartBaselineY;
    for (const line of lines) {
      this.text(line, x, cy, { font, size, color });
      cy += lineHeight;
    }
    return cy;
  }

  /**
   * Draws the Nodus Labs geometric N-node vector emblem scaled to `size` at (x, topY).
   */
  drawBrandEmblem(x: number, topY: number, size: number, color: string = RGB.ink) {
    const s = size / 64;
    const px = (vx: number) => f(x + vx * s);
    const py = (vy: number) => f(this.y(topY + vy * s));
    const sw = f(5.4 * s);

    this.ops.push(
      `q ${sw} w 0 J 0 j ${color} RG ` +
        `${px(14)} ${py(50)} m ${px(14)} ${py(14)} l ${px(25)} ${py(25)} l S ` +
        `${px(50)} ${py(14)} m ${px(50)} ${py(50)} l ${px(39)} ${py(39)} l S Q`
    );
    this.circle(x + 32 * s, topY + 32 * s, 5 * s, RGB.copper);
  }

  buildStream(): string {
    return this.ops.join("\n");
  }
}

function drawSectionHeading(page: PageCanvas, num: string, title: string, topY: number): number {
  page.text(`${num} // ${title.toUpperCase()}`, MARGIN, topY, {
    font: "F4",
    size: 8.5,
    color: RGB.copper,
  });
  page.line(MARGIN, topY + 5, PAGE_W - MARGIN, topY + 5, RGB.hairline, 0.75);
  return topY + 17;
}

function drawFooter(page: PageCanvas, pageNumber: number, totalPages: number, siteUrl: string) {
  const fy = PAGE_H - 34;
  page.line(MARGIN, fy - 10, PAGE_W - MARGIN, fy - 10, RGB.hairline, 0.6);
  page.text(
    `NODUS LABS  ·  BASALTIUM (BSL-01) TECHNICAL DATASHEET  ·  ${siteUrl.replace(/^https?:\/\//, "")}`,
    MARGIN,
    fy,
    { font: "F3", size: 7.2, color: RGB.ash }
  );
  page.text(`Page ${pageNumber} of ${totalPages}`, PAGE_W - MARGIN, fy, {
    font: "F4",
    size: 7.5,
    color: RGB.ink,
    align: "right",
  });
}

function buildPageOne(item: HardwareItem, siteUrl: string): string {
  const page = new PageCanvas();

  // Top precision copper/blue accent rule
  page.fillRect(0, 0, PAGE_W, 4, RGB.copper);

  // Header bar
  page.drawBrandEmblem(MARGIN, 22, 22, RGB.ink);
  page.text("NODUS", MARGIN + 29, 36.5, { font: "F2", size: 11.5, color: RGB.ink });
  page.text("LABS", MARGIN + 76, 36.5, { font: "F1", size: 11.5, color: RGB.ash });

  page.text("TECHNICAL DATASHEET", PAGE_W - MARGIN, 30, {
    font: "F4",
    size: 8,
    color: RGB.copper,
    align: "right",
  });
  page.text(`${item.partNumber}  ·  ${item.revision}  ·  ${item.status}`, PAGE_W - MARGIN, 41, {
    font: "F3",
    size: 7.5,
    color: RGB.ash,
    align: "right",
  });

  page.line(MARGIN, 54, PAGE_W - MARGIN, 54, RGB.hairline, 0.8);

  // Title Block
  page.text(item.category.toUpperCase(), MARGIN, 74, {
    font: "F4",
    size: 8,
    color: RGB.copper,
  });
  page.text(`${item.name} (${item.partNumber})`, MARGIN, 97, {
    font: "F2",
    size: 22,
    color: RGB.ink,
  });

  // Status pill on right of title
  page.fillAndStrokeRect(PAGE_W - MARGIN - 134, 74, 134, 20, RGB.copperSoft, RGB.copper, 0.6);
  page.text(item.status, PAGE_W - MARGIN - 67, 87, {
    font: "F4",
    size: 7.2,
    color: RGB.copper,
    align: "center",
  });

  let y = page.paragraph(item.description, MARGIN, 115, CONTENT_W, {
    font: "F1",
    size: 9.5,
    color: RGB.ash,
    lineHeight: 14,
  });

  // 4-Metric Highlight Strip
  y += 6;
  const metrics = [
    { label: "EXTERNAL VRAM", value: "0 MB", sub: "No off-die DRAM bus", accent: RGB.litho },
    { label: "INFERENCE LATENCY", value: "< 1.0 ms", sub: "Cycle-exact, 0 jitter", accent: RGB.copper },
    { label: "POWER ENVELOPE", value: "0.8–2.5 W", sub: "100% passive fanless", accent: RGB.ink },
    { label: "PACKAGE FOOTPRINT", value: "QFN-64", sub: "9 × 9 mm, 0.5 mm pitch", accent: RGB.ink },
  ];
  const cardGap = 8;
  const cardW = (CONTENT_W - cardGap * 3) / 4;
  const cardH = 54;

  metrics.forEach((m, idx) => {
    const cx = MARGIN + idx * (cardW + cardGap);
    page.fillAndStrokeRect(cx, y, cardW, cardH, RGB.subtle, RGB.hairline, 0.65);
    page.text(m.label, cx + 10, y + 15, { font: "F4", size: 6.6, color: RGB.ash });
    page.text(m.value, cx + 10, y + 34, { font: "F2", size: 15, color: m.accent });
    page.text(m.sub, cx + 10, y + 46, { font: "F1", size: 7.2, color: RGB.ash });
  });

  // SECTION 01: Electrical & Architectural Parameters
  y += cardH + 24;
  y = drawSectionHeading(page, "01", "Electrical & Architectural Specifications", y);

  const labelColW = 164;
  const valColW = CONTENT_W - labelColW;

  // Table header
  page.fillAndStrokeRect(MARGIN, y, CONTENT_W, 20, RGB.darkBg, RGB.darkBg, 0.5);
  page.text("PARAMETER", MARGIN + 10, y + 13, { font: "F4", size: 7.5, color: RGB.white });
  page.text("SPECIFICATION", MARGIN + labelColW + 10, y + 13, {
    font: "F4",
    size: 7.5,
    color: RGB.white,
  });
  y += 20;

  item.parameters.forEach((param, idx) => {
    const wrappedVal = wrapText(param.value, "F3", 8.3, valColW - 20);
    const rowH = Math.max(21, wrappedVal.length * 12 + 9);
    const bg = idx % 2 === 0 ? RGB.white : RGB.subtle;
    page.fillAndStrokeRect(MARGIN, y, CONTENT_W, rowH, bg, RGB.hairline, 0.5);
    page.line(MARGIN + labelColW, y, MARGIN + labelColW, y + rowH, RGB.hairline, 0.5);

    page.text(param.label, MARGIN + 10, y + 13.5, {
      font: "F2",
      size: 8.3,
      color: RGB.ink,
    });
    wrappedVal.forEach((line, lIdx) => {
      page.text(line, MARGIN + labelColW + 10, y + 13.5 + lIdx * 12, {
        font: "F3",
        size: 8.2,
        color: idx === 2 ? RGB.litho : idx === 3 ? RGB.copper : RGB.ink,
      });
    });
    y += rowH;
  });

  // SECTION 02: Memory Wall Benchmark Comparison
  y += 22;
  y = drawSectionHeading(page, "02", "Memory Wall Workload Benchmarks (Legacy GPU vs BSL-01)", y);

  // Table columns
  const cols = [
    { label: "WORKLOAD PROFILE", w: 132 },
    { label: "LEGACY EDGE GPU", w: 192 },
    { label: "BASALTIUM (BSL-01)", w: CONTENT_W - 324 },
  ];

  page.fillAndStrokeRect(MARGIN, y, CONTENT_W, 20, RGB.subtle, RGB.hairline, 0.6);
  let colX = MARGIN;
  cols.forEach((c, idx) => {
    page.text(c.label, colX + 8, y + 13, {
      font: "F4",
      size: 7.2,
      color: idx === 2 ? RGB.copper : RGB.ink,
    });
    if (idx > 0) {
      page.line(colX, y, colX, y + 20, RGB.hairline, 0.5);
    }
    colX += c.w;
  });
  y += 20;

  ARCHITECTURE_WORKLOADS.forEach((wl, idx) => {
    const rowH = 52;
    const bg = idx % 2 === 0 ? RGB.white : RGB.panel;
    page.fillAndStrokeRect(MARGIN, y, CONTENT_W, rowH, bg, RGB.hairline, 0.5);

    const x0 = MARGIN;
    const x1 = MARGIN + cols[0].w;
    const x2 = x1 + cols[1].w;
    page.line(x1, y, x1, y + rowH, RGB.hairline, 0.5);
    page.line(x2, y, x2, y + rowH, RGB.hairline, 0.5);

    // Workload name
    page.text(wl.shortLabel, x0 + 8, y + 15, { font: "F2", size: 8.6, color: RGB.ink });
    page.paragraph(wl.title, x0 + 8, y + 26, cols[0].w - 14, {
      font: "F1",
      size: 7.2,
      color: RGB.ash,
      lineHeight: 9.8,
    });

    // Legacy GPU cell
    page.text(`${wl.legacy.latency} · ${wl.legacy.power}`, x1 + 8, y + 15, {
      font: "F2",
      size: 7.5,
      color: RGB.thermal,
    });
    page.text(`VRAM: ${wl.legacy.vram} | ${wl.legacy.busTraffic}`, x1 + 8, y + 26, {
      font: "F1",
      size: 7.1,
      color: RGB.ash,
    });
    // Energy bar (Legacy)
    const barW = cols[1].w - 16;
    page.fillRect(x1 + 8, y + 34, barW, 5, RGB.hairline);
    page.fillRect(x1 + 8, y + 34, (barW * wl.legacy.fetchEnergyPct) / 100, 5, RGB.thermal);
    page.text(`${wl.legacy.fetchEnergyPct}% off-die data movement energy tax`, x1 + 8, y + 47, {
      font: "F3",
      size: 6.5,
      color: RGB.thermal,
    });

    // BSL-01 cell
    page.text(`${wl.bsl01.latency} · ${wl.bsl01.power}`, x2 + 8, y + 15, {
      font: "F2",
      size: 7.7,
      color: RGB.litho,
    });
    page.text(`VRAM: ${wl.bsl01.vram} | ${wl.bsl01.busTraffic}`, x2 + 8, y + 26, {
      font: "F1",
      size: 7.1,
      color: RGB.ink,
    });
    const bslBarW = cols[2].w - 16;
    page.fillRect(x2 + 8, y + 34, bslBarW, 5, RGB.hairline);
    page.fillRect(x2 + 8, y + 34, (bslBarW * wl.bsl01.computeEnergyPct) / 100, 5, RGB.copper);
    page.text(`${wl.bsl01.computeEnergyPct}% direct silicon compute (0% DRAM fetch)`, x2 + 8, y + 47, {
      font: "F3",
      size: 6.4,
      color: RGB.copper,
    });

    y += rowH;
  });

  drawFooter(page, 1, 2, siteUrl);
  return page.buildStream();
}

function buildPageTwo(item: HardwareItem, siteUrl: string): string {
  const page = new PageCanvas();

  // Top accent strip
  page.fillRect(0, 0, PAGE_W, 4, RGB.copper);

  // Compact running header
  page.drawBrandEmblem(MARGIN, 19, 16, RGB.ink);
  page.text("NODUS LABS  //  BASALTIUM (BSL-01) TECHNICAL DATASHEET", MARGIN + 22, 30, {
    font: "F4",
    size: 8,
    color: RGB.ink,
  });
  page.text(item.revision, PAGE_W - MARGIN, 30, {
    font: "F3",
    size: 8,
    color: RGB.ash,
    align: "right",
  });
  page.line(MARGIN, 42, PAGE_W - MARGIN, 42, RGB.hairline, 0.75);

  // SECTION 03: Mechanical Package & QFN-64 Pinout Map
  let y = 60;
  y = drawSectionHeading(page, "03", "QFN-64 Mechanical Footprint & Pinout Architecture", y);

  // Left: Vector QFN-64 Top-View Package CAD Diagram
  const diagX = MARGIN;
  const diagY = y;
  const diagW = 196;
  const diagH = 204;

  page.fillAndStrokeRect(diagX, diagY, diagW, diagH, RGB.subtle, RGB.hairline, 0.75);
  page.text("TOP VIEW // QFN-64 (9.00 × 9.00 MM)", diagX + 10, diagY + 15, {
    font: "F4",
    size: 7,
    color: RGB.ash,
  });

  // Outer package square
  const pkgSize = 114;
  const pkgX = diagX + (diagW - pkgSize) / 2;
  const pkgY = diagY + 38;

  // 16 pins on each of 4 sides
  for (let i = 0; i < 16; i++) {
    const offset = 11 + i * 6.0;
    // Top pins (PWR)
    page.fillRect(pkgX + offset, pkgY - 7, 3.2, 6, i < 8 ? RGB.copper : RGB.titanium);
    // Bottom pins (EGRESS)
    page.fillRect(pkgX + offset, pkgY + pkgSize + 1, 3.2, 6, RGB.copper);
    // Left pins (CTL)
    page.fillRect(pkgX - 7, pkgY + offset, 6, 3.2, RGB.litho);
    // Right pins (INGRESS)
    page.fillRect(pkgX + pkgSize + 1, pkgY + offset, 6, 3.2, RGB.litho);
  }

  // Package body
  page.fillAndStrokeRect(pkgX, pkgY, pkgSize, pkgSize, RGB.darkBg, RGB.ink, 1.0);
  // Inner exposed silicon die outline
  page.fillAndStrokeRect(pkgX + 18, pkgY + 18, pkgSize - 36, pkgSize - 36, RGB.darkSurface, RGB.copper, 0.8);

  // 4 Compute quadrants inside die
  const qSize = 31;
  for (let qr = 0; qr < 2; qr++) {
    for (let qc = 0; qc < 2; qc++) {
      const qx = pkgX + 24 + qc * (qSize + 4);
      const qy = pkgY + 24 + qr * (qSize + 4);
      page.fillAndStrokeRect(
        qx,
        qy,
        qSize,
        qSize,
        RGB.darkBg,
        (qr + qc) % 2 === 0 ? RGB.copper : RGB.litho,
        0.55
      );
    }
  }

  // Pin 1 index dot
  page.circle(pkgX + 9, pkgY + 9, 2.5, RGB.copper);

  // Die label inside center
  page.fillRect(pkgX + 27, pkgY + 49, 60, 16, RGB.darkBg);
  page.text("BSL-01 DIE", pkgX + pkgSize / 2, pkgY + 59.5, {
    font: "F4",
    size: 7.4,
    color: RGB.white,
    align: "center",
  });

  // Bank labels around CAD diagram
  page.text("PWR (01-08, 49-56)", pkgX + pkgSize / 2, pkgY - 12, {
    font: "F3",
    size: 6.2,
    color: RGB.copper,
    align: "center",
  });
  page.text("EGRESS (33-48)", pkgX + pkgSize / 2, pkgY + pkgSize + 18, {
    font: "F3",
    size: 6.2,
    color: RGB.copper,
    align: "center",
  });
  page.text("CTL", diagX + 16, pkgY + pkgSize / 2 + 2, {
    font: "F3",
    size: 6.2,
    color: RGB.litho,
    align: "center",
  });
  page.text("LVDS", diagX + diagW - 16, pkgY + pkgSize / 2 + 2, {
    font: "F3",
    size: 6.2,
    color: RGB.litho,
    align: "center",
  });

  // Bottom CAD caption
  page.text("0.50 mm pitch  ·  Exposed Thermal EPAD", diagX + diagW / 2, diagY + diagH - 12, {
    font: "F3",
    size: 6.6,
    color: RGB.ash,
    align: "center",
  });

  // Right: Pinout & Interface Map Table
  const mapX = diagX + diagW + 14;
  const mapW = CONTENT_W - diagW - 14;
  let my = diagY;

  item.pinoutSummary.forEach((row, idx) => {
    const boxH = 46.5;
    page.fillAndStrokeRect(mapX, my, mapW, boxH, idx % 2 === 0 ? RGB.white : RGB.subtle, RGB.hairline, 0.65);
    // Left color accent bar
    page.fillRect(mapX, my, 3, boxH, idx % 2 === 0 ? RGB.copper : RGB.litho);

    page.text(row.group, mapX + 11, my + 15, { font: "F4", size: 8.2, color: RGB.ink });
    page.text(`PINS ${row.pins}`, mapX + mapW - 10, my + 15, {
      font: "F4",
      size: 7.5,
      color: idx % 2 === 0 ? RGB.copper : RGB.litho,
      align: "right",
    });
    page.paragraph(row.detail, mapX + 11, my + 28, mapW - 22, {
      font: "F1",
      size: 8.1,
      color: RGB.ash,
      lineHeight: 11,
    });
    my += boxH + 6;
  });

  // Architectural Block Callouts (2x2 compact grid below)
  y = diagY + diagH + 12;
  const calloutW = (CONTENT_W - 10) / 2;
  const calloutH = 62;
  BSL01_CALLOUTS.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = MARGIN + col * (calloutW + 10);
    const cy = y + row * (calloutH + 8);
    page.fillAndStrokeRect(cx, cy, calloutW, calloutH, RGB.panel, RGB.hairline, 0.6);
    page.text(`${c.code}  //  ${c.label}`, cx + 10, cy + 14, {
      font: "F4",
      size: 7.5,
      color: RGB.ink,
    });
    page.text(c.spec, cx + 10, cy + 25, {
      font: "F3",
      size: 6.8,
      color: RGB.litho,
    });
    page.paragraph(c.summary, cx + 10, cy + 37, calloutW - 20, {
      font: "F1",
      size: 7.4,
      color: RGB.ash,
      lineHeight: 10.2,
    });
  });

  // SECTION 04: NODUS-CC Compiler & Vertical Stack
  y += calloutH * 2 + 24;
  y = drawSectionHeading(page, "04", "NODUS-CC Lowering Pipeline & Vertical Stack", y);

  // 4-Stage horizontal compiler flow
  const stages = [
    { step: "01", title: "GRAPH IR", sub: "ONNX / PyTorch", color: RGB.ink },
    { step: "02", title: "QUANT + PRUNE", sub: "INT4 / INT8 / 1.58b", color: RGB.copper },
    { step: "03", title: "SV NETLIST", sub: "Fused MAC Fabric", color: RGB.titanium },
    { step: "04", title: "BSL-01 DIE", sub: "0 MB Ext VRAM", color: RGB.litho },
  ];
  const stGap = 12;
  const stW = (CONTENT_W - stGap * 3) / 4;
  const stH = 42;

  stages.forEach((st, idx) => {
    const sx = MARGIN + idx * (stW + stGap);
    page.fillAndStrokeRect(sx, y, stW, stH, RGB.subtle, st.color, 0.75);
    page.text(`${st.step} // ${st.title}`, sx + 8, y + 16, {
      font: "F4",
      size: 7.6,
      color: st.color,
    });
    page.text(st.sub, sx + 8, y + 30, { font: "F3", size: 7.3, color: RGB.ash });
    if (idx < 3) {
      page.line(sx + stW + 2, y + stH / 2, sx + stW + stGap - 2, y + stH / 2, RGB.copper, 1.1);
    }
  });

  // Compact 5-layer Vertical Engineering Table
  y += stH + 12;
  const vRowH = 22;
  ECOSYSTEM_PILLARS.forEach((pillar, idx) => {
    const bg = idx % 2 === 0 ? RGB.white : RGB.subtle;
    page.fillAndStrokeRect(MARGIN, y, CONTENT_W, vRowH, bg, RGB.hairline, 0.5);
    page.text(`${pillar.index}  ${pillar.shortTitle}`, MARGIN + 8, y + 14, {
      font: "F2",
      size: 8,
      color: pillar.id === "silicon" ? RGB.copper : RGB.ink,
    });
    page.text(pillar.tagline, MARGIN + 122, y + 14, {
      font: "F1",
      size: 7.5,
      color: RGB.ash,
    });
    page.text(pillar.specs[0]?.value ?? "", PAGE_W - MARGIN - 8, y + 14, {
      font: "F4",
      size: 7.2,
      color: RGB.ink,
      align: "right",
    });
    y += vRowH;
  });

  // SECTION 05: Target Deployment Profiles & Evaluation Access
  y += 20;
  y = drawSectionHeading(page, "05", "Target Deployment Profiles & Evaluation Kit Access", y);

  // Two-column bottom panel: Left = target applications, Right = NDA & Evaluation CTA
  const leftW = CONTENT_W * 0.56;
  const rightX = MARGIN + leftW + 14;
  const rightW = CONTENT_W - leftW - 14;

  let ay = y + 4;
  item.targetApplications.forEach((app) => {
    page.circle(MARGIN + 4, ay - 3, 2.1, RGB.copper);
    page.text(app, MARGIN + 13, ay, { font: "F1", size: 8.6, color: RGB.ink });
    ay += 17;
  });

  // Right NDA / Evaluation Card
  page.fillAndStrokeRect(rightX, y - 6, rightW, 74, RGB.darkBg, RGB.darkBg, 0.6);
  page.text("EVALUATION & FULL NDA PACKAGE", rightX + 12, y + 10, {
    font: "F4",
    size: 7.2,
    color: RGB.copper,
  });
  page.paragraph(
    "Request the BSL-01 FPGA evaluation kit, cycle-accurate RTL characterization reports, or custom model compilation benchmarks.",
    rightX + 12,
    y + 23,
    rightW - 24,
    { font: "F1", size: 7.6, color: RGB.white, lineHeight: 10.6 }
  );
  page.text(`${siteUrl}/technical#initiate`, rightX + 12, y + 58, {
    font: "F3",
    size: 7.3,
    color: RGB.copperSoft,
  });

  drawFooter(page, 2, 2, siteUrl);
  return page.buildStream();
}

/**
 * Assembles a standards-compliant PDF 1.4 binary buffer with exact byte xref table.
 */
export function generateBasaltiumDatasheetPdf(partNumber = "BSL-01"): Buffer {
  const item =
    HARDWARE_LINEUP.find((h) => h.partNumber.toLowerCase() === partNumber.toLowerCase()) ??
    HARDWARE_LINEUP[0];
  const siteUrl = getSiteUrl();

  const page1Stream = buildPageOne(item, siteUrl);
  const page2Stream = buildPageTwo(item, siteUrl);

  const objects: string[] = [
    // 1: Catalog
    `<< /Type /Catalog /Pages 2 0 R >>`,
    // 2: Pages
    `<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>`,
    // 3: Page 1
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(PAGE_W)} ${f(
      PAGE_H
    )}] /Resources << /Font << /F1 7 0 R /F2 8 0 R /F3 9 0 R /F4 10 0 R >> >> /Contents 5 0 R >>`,
    // 4: Page 2
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(PAGE_W)} ${f(
      PAGE_H
    )}] /Resources << /Font << /F1 7 0 R /F2 8 0 R /F3 9 0 R /F4 10 0 R >> >> /Contents 6 0 R >>`,
    // 5: Page 1 Content Stream
    `<< /Length ${Buffer.byteLength(page1Stream, "latin1")} >>\nstream\n${page1Stream}\nendstream`,
    // 6: Page 2 Content Stream
    `<< /Length ${Buffer.byteLength(page2Stream, "latin1")} >>\nstream\n${page2Stream}\nendstream`,
    // 7-10: Built-in Type1 Helvetica & Courier fonts with WinAnsiEncoding
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>`,
    `<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>`,
    // 11: Document Info Metadata
    `<< /Title (${encodePdfText(
      `Nodus Labs — ${item.name} (${item.partNumber}) Technical Datasheet`
    )}) /Author (Nodus Labs) /Subject (Hardwired Edge AI Silicon Specifications) /Creator (Nodus Labs Datasheet Engine) >>`,
  ];

  const chunks: string[] = [];
  let offset = 0;

  const push = (str: string) => {
    chunks.push(str);
    offset += Buffer.byteLength(str, "latin1");
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");

  const offsets: number[] = [0]; // Object 0 is free entry
  objects.forEach((body, idx) => {
    offsets.push(offset);
    push(`${idx + 1} 0 obj\n${body}\nendobj\n`);
  });

  const xrefOffset = offset;
  push(`xref\n0 ${objects.length + 1}\n`);
  push("0000000000 65535 f \n");
  for (let i = 1; i <= objects.length; i++) {
    push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 11 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return Buffer.from(chunks.join(""), "latin1");
}
