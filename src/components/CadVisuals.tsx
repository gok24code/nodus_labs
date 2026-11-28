import React from "react";

/**
 * Bespoke industrial CAD drawings for each of the 5 T-shaped pillars.
 * Uses CSS theme tokens so Dark & Light Cleanroom modes are both razor-sharp.
 */
export function PillarCadSchematic({ pillarId }: { pillarId: string }) {
  switch (pillarId) {
    case "pcb":
      return (
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full"
          role="img"
          aria-label="6-layer HDI matte-black ENIG PCB stackup cross-section with micro-vias"
        >
          <defs>
            <pattern id="fr4-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--cad-stroke)" strokeWidth="0.9" />
            </pattern>
          </defs>

          <text x="12" y="16" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" letterSpacing="1.1">
            FIG 01 // 6-LAYER HDI STACKUP CROSS-SECTION (1.60 MM)
          </text>
          <text x="408" y="16" textAnchor="end" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5">
            ENIG // TG170
          </text>

          {[
            { y: 28, h: 6, label: "L1 // SIG + ENIG", fill: "var(--color-copper-trace)", opacity: 0.92, thick: "35µm" },
            { y: 46, h: 5, label: "L2 // SOLID GND", fill: "var(--color-litho-ice)", opacity: 0.65, thick: "35µm" },
            { y: 66, h: 5, label: "L3 // 100Ω DIFF", fill: "var(--color-copper-trace)", opacity: 0.72, thick: "18µm" },
            { y: 88, h: 5, label: "L4 // PWR PLANE", fill: "var(--cad-muted)", opacity: 0.6, thick: "35µm" },
            { y: 108, h: 5, label: "L5 // SOLID GND", fill: "var(--color-litho-ice)", opacity: 0.65, thick: "35µm" },
            { y: 126, h: 6, label: "L6 // SIG + ENIG", fill: "var(--color-copper-trace)", opacity: 0.92, thick: "35µm" },
          ].map((layer, i) => (
            <g key={layer.label}>
              {i < 5 && (
                <rect
                  x="118"
                  y={layer.y + layer.h}
                  width="224"
                  height={[12, 15, 17, 15, 12][i]}
                  fill="url(#fr4-hatch)"
                  stroke="var(--cad-stroke)"
                  strokeWidth="0.6"
                />
              )}
              <rect x="118" y={layer.y} width="224" height={layer.h} fill={layer.fill} opacity={layer.opacity} />
              <text x="12" y={layer.y + layer.h - 0.5} fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.2">
                {layer.label}
              </text>
              <line x1="98" y1={layer.y + layer.h / 2} x2="114" y2={layer.y + layer.h / 2} stroke="var(--cad-stroke-strong)" strokeWidth="0.8" />
              <text x="352" y={layer.y + layer.h - 0.5} fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7">
                {layer.thick}
              </text>
            </g>
          ))}

          <polygon points="164,28 176,28 173,51 167,51" fill="var(--cad-surface)" stroke="var(--color-copper-trace)" strokeWidth="1.2" />
          <rect x="228" y="46" width="8" height="67" fill="var(--cad-surface)" stroke="var(--color-litho-ice)" strokeWidth="1.1" />
          <rect x="292" y="28" width="10" height="104" fill="var(--cad-surface)" stroke="var(--color-copper-trace)" strokeWidth="1.3" />
          <line x1="297" y1="28" x2="297" y2="132" stroke="var(--cad-stroke-strong)" strokeWidth="1" strokeDasharray="2 2" />

          <g stroke="var(--cad-stroke-strong)" strokeWidth="0.8">
            <line x1="392" y1="28" x2="392" y2="132" />
            <line x1="388" y1="28" x2="396" y2="28" />
            <line x1="388" y1="132" x2="396" y2="132" />
          </g>
          <text
            x="404"
            y="84"
            textAnchor="middle"
            fill="var(--cad-muted)"
            fontFamily="var(--font-jetbrains-mono), monospace"
            fontSize="7"
            transform="rotate(-90 404 84)"
          >
            1.60 MM ±8%
          </text>

          <text x="118" y="147" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            MICRO-VIA (L1-L2)   |   BURIED (L2-L5)   |   PTH (L1-L6)
          </text>
        </svg>
      );

    case "modules":
      return (
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full"
          role="img"
          aria-label="45 by 45 millimeter SOM mechanical outline with dual 120-pin mezzanine connectors"
        >
          <text x="12" y="16" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" letterSpacing="1.1">
            FIG 02 // NODUS SOM-01 MECHANICAL TOPOLOGY (45 × 45 MM)
          </text>
          <text x="408" y="16" textAnchor="end" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5">
            240-PIN B2B
          </text>

          <g transform="translate(26 26)">
            <rect x="0" y="0" width="114" height="114" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1.2" />
            {[
              [9, 9],
              [105, 9],
              [9, 105],
              [105, 105],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="5" fill="none" stroke="var(--color-copper-trace)" strokeWidth="0.9" />
                <circle cx={cx} cy={cy} r="2.4" fill="var(--cad-surface)" stroke="var(--cad-stroke-strong)" strokeWidth="0.8" />
              </g>
            ))}

            <rect x="31" y="29" width="52" height="52" fill="var(--cad-subpanel)" stroke="var(--color-copper-trace)" strokeWidth="1" />
            <polygon points="31,37 39,29 31,29" fill="var(--color-copper-trace)" />
            <text x="57" y="53" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" fontWeight="600">
              U1: SILICON
            </text>
            <text x="57" y="64" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.3">
              ASIC / FPGA
            </text>

            <rect x="11" y="42" width="14" height="24" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="0.8" />
            <rect x="89" y="46" width="13" height="16" fill="var(--cad-subpanel)" stroke="var(--color-litho-ice)" strokeWidth="0.8" />

            <rect x="20" y="90" width="74" height="8" fill="none" stroke="var(--color-litho-ice)" strokeWidth="0.9" strokeDasharray="2 1.5" />
            <rect x="20" y="14" width="74" height="8" fill="none" stroke="var(--color-litho-ice)" strokeWidth="0.9" strokeDasharray="2 1.5" />
          </g>

          <g transform="translate(184 44)">
            <text x="0" y="-8" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7">
              SIDE ELEVATION // CONDUCTION STACK
            </text>
            <rect x="0" y="8" width="196" height="10" fill="var(--cad-copper-fill)" stroke="var(--color-copper-trace)" strokeWidth="1" />
            <text x="98" y="15.5" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
              NICKEL-PLATED COPPER SPREADER
            </text>
            <rect x="52" y="18" width="92" height="14" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
            <text x="98" y="27.5" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
              HARDWIRED SILICON PACKAGE
            </text>
            <rect x="0" y="32" width="196" height="9" fill="var(--cad-panel)" stroke="var(--cad-muted)" strokeWidth="1" />
            <text x="98" y="39" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.3">
              6-LAYER ENIG SOM SUBSTRATE
            </text>
            <rect x="22" y="41" width="46" height="12" fill="var(--cad-litho-fill)" stroke="var(--color-litho-ice)" strokeWidth="0.9" />
            <rect x="128" y="41" width="46" height="12" fill="var(--cad-litho-fill)" stroke="var(--color-litho-ice)" strokeWidth="0.9" />
            <text x="45" y="49" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6">
              J1: 120P
            </text>
            <text x="151" y="49" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6">
              J2: 120P
            </text>

            <line x1="-10" y1="53" x2="206" y2="53" stroke="var(--cad-stroke-strong)" strokeWidth="1" strokeDasharray="3 2" />
            <text x="98" y="66" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
              CARRIER MATING PLANE (5.2 MM TOTAL Z-HEIGHT)
            </text>
          </g>
        </svg>
      );

    case "silicon":
      return (
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full"
          role="img"
          aria-label="FPGA prototype to hardwired ASIC silicon collapse schematic"
        >
          <text x="12" y="16" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" letterSpacing="1.1">
            FIG 03 // FPGA-TO-HARDWIRED SILICON GATE COLLAPSE
          </text>
          <text x="408" y="16" textAnchor="end" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5">
            RTL -&gt; GDSII
          </text>

          <g transform="translate(14 32)">
            <rect x="0" y="0" width="144" height="94" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
            <text x="72" y="14" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7">
              STAGE A // FPGA EMULATION
            </text>
            {Array.from({ length: 24 }, (_, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              return (
                <rect
                  key={idx}
                  x={12 + col * 20}
                  y={24 + row * 15}
                  width="15"
                  height="10"
                  fill="var(--cad-subpanel)"
                  stroke={idx % 5 === 0 ? "var(--cad-muted)" : "var(--cad-stroke)"}
                  strokeWidth="0.7"
                />
              );
            })}
            <text x="72" y="88" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.4">
              PROGRAMMABLE LUT + ROUTING OVERHEAD
            </text>
          </g>

          <g stroke="var(--color-copper-trace)" strokeWidth="1.2">
            <line x1="168" y1="79" x2="226" y2="79" />
            <polyline points="220,74 226,79 220,84" fill="none" />
          </g>
          <text x="197" y="69" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            WEIGHT
          </text>
          <text x="197" y="93" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            BAKING
          </text>

          <g transform="translate(238 32)">
            <rect x="0" y="0" width="168" height="94" fill="var(--cad-panel)" stroke="var(--color-copper-trace)" strokeWidth="1.2" />
            <text x="84" y="14" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7" fontWeight="600">
              STAGE B // HARDWIRED METAL MASK
            </text>
            {Array.from({ length: 32 }, (_, idx) => {
              const col = idx % 8;
              const row = Math.floor(idx / 8);
              return (
                <rect
                  key={idx}
                  x={14 + col * 18}
                  y={23 + row * 11}
                  width="14"
                  height="8"
                  fill="var(--cad-copper-fill)"
                  stroke={row % 2 === 0 ? "var(--color-copper-trace)" : "var(--color-litho-ice)"}
                  strokeWidth="0.7"
                  opacity="0.9"
                />
              );
            })}
            <rect x="14" y="70" width="140" height="16" fill="var(--cad-void-bg)" stroke="var(--color-thermal-red)" strokeWidth="0.8" strokeDasharray="2 2" />
            <text x="84" y="80.5" textAnchor="middle" fill="var(--color-thermal-red)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.4">
              DRAM PHY: REMOVED (0 MB EXT VRAM)
            </text>
          </g>

          <text x="14" y="143" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            BIT-EXACT VERIFICATION ACROSS BOTH TARGETS VIA NODUS-CC
          </text>
        </svg>
      );

    case "sdk":
      return (
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full"
          role="img"
          aria-label="NODUS-CC deterministic lowering pipeline and static SRAM memory map"
        >
          <text x="12" y="16" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" letterSpacing="1.1">
            FIG 04 // NODUS-CC LOWERING &amp; ZERO-ALLOCATION MEMORY MAP
          </text>
          <text x="408" y="16" textAnchor="end" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5">
            WCET PROVEN
          </text>

          {[
            { x: 14, code: "01", name: "ONNX IR", sub: "GRAPH FOLD", stroke: "var(--cad-stroke-strong)" },
            { x: 114, code: "02", name: "INT4 BAKE", sub: "PRUNE + QUANT", stroke: "var(--color-copper-trace)" },
            { x: 214, code: "03", name: "SV RTL", sub: "FUSED NETLIST", stroke: "var(--color-copper-trace)" },
            { x: 314, code: "04", name: "C23/RUST", sub: "BARE HAL", stroke: "var(--color-litho-ice)" },
          ].map((stage, i) => (
            <g key={stage.code}>
              <rect x={stage.x} y="30" width="88" height="44" fill="var(--cad-panel)" stroke={stage.stroke} strokeWidth="1" />
              <text x={stage.x + 8} y="43" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
                {stage.code}
              </text>
              <text x={stage.x + 8} y="56" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="8" fontWeight="600">
                {stage.name}
              </text>
              <text x={stage.x + 8} y="67" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.2">
                {stage.sub}
              </text>
              {i < 3 && (
                <line x1={stage.x + 88} y1="52" x2={stage.x + 100} y2="52" stroke="var(--color-litho-ice)" strokeWidth="1" />
              )}
            </g>
          ))}

          <text x="14" y="96" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7">
            RUNTIME SRAM FOOTPRINT (&lt; 64 KB TOTAL // NO HEAP / NO MALLOC)
          </text>
          <rect x="14" y="104" width="392" height="22" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
          <rect x="15" y="105" width="76" height="20" fill="var(--cad-copper-fill)" stroke="var(--color-copper-trace)" strokeWidth="0.7" />
          <rect x="92" y="105" width="110" height="20" fill="var(--cad-litho-fill)" stroke="var(--color-litho-ice)" strokeWidth="0.7" />
          <rect x="203" y="105" width="54" height="20" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="0.7" />

          <text x="53" y="118" textAnchor="middle" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
            HAL 12KB
          </text>
          <text x="147" y="118" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
            IO RING BUF 24KB
          </text>
          <text x="230" y="118" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
            STACK 8KB
          </text>
          <text x="331" y="118" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
            HEADROOM 20KB (STATIC)
          </text>

          <text x="14" y="143" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            0X0000_0000                                                         0X0001_0000
          </text>
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 420 156"
          className="h-auto w-full"
          role="img"
          aria-label="IP67 CNC aluminum passive thermal conduction enclosure cross-section"
        >
          <text x="12" y="16" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5" letterSpacing="1.1">
            FIG 05 // IP67 PASSIVE CONDUCTION ENCLOSURE SECTION
          </text>
          <text x="408" y="16" textAnchor="end" fill="var(--color-copper-trace)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7.5">
            0 DB FANLESS
          </text>

          <g fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1">
            <path d="M 38 48 V 30 H 54 V 44 H 70 V 30 H 86 V 44 H 102 V 30 H 118 V 44 H 134 V 30 H 150 V 44 H 166 V 30 H 182 V 44 H 198 V 30 H 214 V 44 H 230 V 30 H 246 V 44 H 262 V 30 H 278 V 44 H 294 V 30 H 310 V 44 H 326 V 30 H 342 V 44 H 358 V 30 H 382 V 56 H 38 Z" />
          </g>
          <path d="M 38 56 H 52 V 118 H 368 V 56 H 382 V 130 H 38 Z" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />

          <rect x="132" y="56" width="156" height="7" fill="var(--color-copper-trace)" opacity="0.85" />
          <text x="210" y="61.8" textAnchor="middle" fill="#FFFFFF" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="5.8" fontWeight="700">
            THERMAL INTERFACE PAD (6 W/MK)
          </text>

          <rect x="148" y="63" width="124" height="16" fill="var(--cad-surface)" stroke="var(--color-copper-trace)" strokeWidth="1" />
          <text x="210" y="73.5" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="7" fontWeight="600">
            HARDWIRED SILICON + SOM
          </text>

          <rect x="74" y="86" width="272" height="10" fill="var(--cad-litho-fill)" stroke="var(--color-litho-ice)" strokeWidth="0.9" />
          <text x="210" y="93.2" textAnchor="middle" fill="var(--color-litho-ice)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.5">
            CARRIER PCB // 9-36V WIDE DC + ISOLATED FIELD IO
          </text>

          <rect x="20" y="78" width="18" height="24" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
          <rect x="382" y="78" width="18" height="24" fill="var(--cad-subpanel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
          <text x="29" y="114" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6">
            M12 PWR
          </text>
          <text x="391" y="114" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6">
            M12 IO
          </text>

          <g stroke="var(--color-copper-trace)" strokeWidth="0.9" opacity="0.85">
            <line x1="170" y1="53" x2="170" y2="36" />
            <line x1="210" y1="53" x2="210" y2="36" />
            <line x1="250" y1="53" x2="250" y2="36" />
          </g>

          <text x="210" y="146" textAnchor="middle" fill="var(--cad-muted)" fontFamily="var(--font-jetbrains-mono), monospace" fontSize="6.8">
            CNC 6061-T6 CHASSIS // -40°C TO +85°C AMBIENT // SEALED O-RING GASKET
          </text>
        </svg>
      );
  }
}

/**
 * Miniature mechanical package / board footprint icon for Hardware Lineup & Spec Drawer.
 */
export function HardwareFootprintGlyph({ id }: { id: string }) {
  if (id === "basaltium" || id === "klast-e1") {
    return (
      <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="42" height="42" fill="var(--cad-surface)" stroke="var(--cad-stroke)" strokeWidth="1" />
        {[12, 16, 20, 24, 28, 32].map((p) => (
          <React.Fragment key={p}>
            <line x1={p} y1="6" x2={p} y2="10" stroke="var(--color-copper-trace)" strokeWidth="1.2" />
            <line x1={p} y1="34" x2={p} y2="38" stroke="var(--color-copper-trace)" strokeWidth="1.2" />
            <line x1="6" y1={p} x2="10" y2={p} stroke="var(--color-copper-trace)" strokeWidth="1.2" />
            <line x1="34" y1={p} x2="38" y2={p} stroke="var(--color-copper-trace)" strokeWidth="1.2" />
          </React.Fragment>
        ))}
        <polygon points="14,10 34,10 34,34 10,34 10,14" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
        <circle cx="15" cy="15" r="1.6" fill="var(--color-copper-trace)" />
        <rect x="18" y="18" width="8" height="8" fill="none" stroke="var(--color-litho-ice)" strokeWidth="0.9" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
      <rect x="1" y="1" width="42" height="42" fill="var(--cad-surface)" stroke="var(--cad-stroke)" strokeWidth="1" />
      <rect x="8" y="8" width="28" height="28" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
    </svg>
  );
}
