export interface PinoutCallout {
  id: string;
  code: string;
  label: string;
  domain: "POWER" | "CONTROL" | "SILICON CORE" | "IO LANE";
  summary: string;
  spec: string;
  pinRange: string;
}

export interface EcosystemPillar {
  id: string;
  index: string;
  shortTitle: string;
  title: string;
  code: string;
  tagline: string;
  executiveSummary: string;
  summary: string;
  deliverables: string[];
  specs: { label: string; value: string }[];
  coDesignLink: string;
}

export interface HardwareItem {
  id: string;
  partNumber: string;
  name: string;
  category: string;
  status:
    | "PHASE 03 // COMING SOON"
    | "R&D // FPGA PROTOTYPE"
    | "PRE-PRODUCTION"
    | "ENGINEERING SAMPLE"
    | "ALPHA TOOLCHAIN";
  statusTone: "copper" | "litho" | "ash";
  summary: string;
  keyMetricLabel: string;
  keyMetricValue: string;
  formFactor: string;
  revision: string;
  description: string;
  parameters: { label: string; value: string }[];
  pinoutSummary: { group: string; pins: string; detail: string }[];
  targetApplications: string[];
}

export interface WorkloadProfile {
  id: string;
  shortLabel: string;
  title: string;
  legacy: {
    vram: string;
    power: string;
    latency: string;
    busTraffic: string;
    fetchEnergyPct: number;
    computeEnergyPct: number;
    jitterTrace: string;
  };
  bsl01: {
    vram: string;
    power: string;
    latency: string;
    busTraffic: string;
    computeEnergyPct: number;
    ioEnergyPct: number;
    lockedTrace: string;
    periodLabel: string;
  };
}

export interface ApplicationCase {
  id: string;
  category: string;
  title: string;
  summary: string;
  metric: string;
  metricLabel: string;
}

export const BSL01_CALLOUTS: PinoutCallout[] = [
  {
    id: "weight-matrix",
    code: "HWM-01",
    label: "HARDWIRED WEIGHT MATRIX",
    domain: "SILICON CORE",
    summary:
      "Quantized model weights etched directly as metal-layer logic and ROM cells, removing external DRAM fetch cycles.",
    spec: "0 MB EXT VRAM // INT4-INT8 FUSED MAC",
    pinRange: "INTERNAL DIE CORE",
  },
  {
    id: "sub-ms-io",
    code: "IO-DET",
    label: "SUB-MS IO",
    domain: "IO LANE",
    summary:
      "Direct sensor-to-compute parallel and LVDS ingress paths bypassing OS schedulers and DMA queuing jitter.",
    spec: "< 420 µs DETERMINISTIC E2E",
    pinRange: "PINS 25-40 (EAST BANK)",
  },
  {
    id: "vcc-rail",
    code: "PWR-0V8",
    label: "VCC",
    domain: "POWER",
    summary:
      "Isolated core and I/O power domains built for predictable thermal budgets with passive cooling.",
    spec: "0.8V CORE / 1.8V IO // < 2.5W TDP",
    pinRange: "PINS 01-08, 49-56",
  },
  {
    id: "spi-i2c",
    code: "CTL-BUS",
    label: "SPI/I2C",
    domain: "CONTROL",
    summary:
      "Low-overhead host telemetry, watchdog supervision, and deterministic boot configuration interface.",
    spec: "QSPI 100 MHz // I2C 3.4 MHz // JTAG",
    pinRange: "PINS 09-16 (WEST BANK)",
  },
];

export const ARCHITECTURE_WORKLOADS: WorkloadProfile[] = [
  {
    id: "vision",
    shortLabel: "Edge Vision",
    title: "High-Speed Edge Vision and Defect Detection",
    legacy: {
      vram: "2,048 MB LPDDR5",
      power: "18.4 W (Fan Required)",
      latency: "14.6 ms (P99 Jitter)",
      busTraffic: "19.2 GB/s Stalled",
      fetchEnergyPct: 82,
      computeEnergyPct: 18,
      jitterTrace:
        "M 18 52 H 44 V 24 H 72 V 52 H 106 V 14 H 154 V 52 H 188 V 32 H 214 V 52 H 256 V 10 H 312 V 52 H 352 V 28 H 386 V 52 H 442",
    },
    bsl01: {
      vram: "0 MB External",
      power: "1.6 W (Passive)",
      latency: "0.42 ms (Exact)",
      busTraffic: "0 B/s Off-Die",
      computeEnergyPct: 94,
      ioEnergyPct: 6,
      lockedTrace:
        "M 18 52 H 42 V 22 H 58 V 52 H 112 V 22 H 128 V 52 H 182 V 22 H 198 V 52 H 252 V 22 H 268 V 52 H 322 V 22 H 338 V 52 H 392 V 22 H 408 V 52 H 442",
      periodLabel: "Δt = 0.42 MS ±0.00 MS // CLOCK-LOCKED",
    },
  },
  {
    id: "anomaly",
    shortLabel: "Anomaly 10kHz",
    title: "10 kHz Acoustic and Vibration Anomaly Detection",
    legacy: {
      vram: "1,024 MB LPDDR4X",
      power: "11.2 W (Throttled)",
      latency: "8.9 ms (DMA Queue)",
      busTraffic: "9.4 GB/s Contended",
      fetchEnergyPct: 78,
      computeEnergyPct: 22,
      jitterTrace:
        "M 18 52 H 56 V 28 H 84 V 52 H 126 V 18 H 168 V 52 H 210 V 36 H 236 V 52 H 276 V 16 H 316 V 52 H 370 V 26 H 404 V 52 H 442",
    },
    bsl01: {
      vram: "0 MB External",
      power: "0.9 W (Passive)",
      latency: "0.18 ms (Exact)",
      busTraffic: "0 B/s Off-Die",
      computeEnergyPct: 96,
      ioEnergyPct: 4,
      lockedTrace:
        "M 18 52 H 34 V 22 H 44 V 52 H 84 V 22 H 94 V 52 H 134 V 22 H 144 V 52 H 184 V 22 H 194 V 52 H 234 V 22 H 244 V 52 H 284 V 22 H 294 V 52 H 334 V 22 H 344 V 52 H 384 V 22 H 394 V 52 H 442",
      periodLabel: "Δt = 0.18 MS ±0.00 MS // ZERO DMA QUEUE",
    },
  },
  {
    id: "control",
    shortLabel: "Motor Loop",
    title: "Closed-Loop Robotics and Motor Control",
    legacy: {
      vram: "4,096 MB Shared",
      power: "24.0 W (Heatsink)",
      latency: "19.4 ms (OS Miss)",
      busTraffic: "28.1 GB/s Saturated",
      fetchEnergyPct: 86,
      computeEnergyPct: 14,
      jitterTrace:
        "M 18 52 H 38 V 12 H 94 V 52 H 130 V 34 H 158 V 52 H 196 V 8 H 264 V 52 H 312 V 24 H 346 V 52 H 378 V 14 H 424 V 52 H 442",
    },
    bsl01: {
      vram: "0 MB External",
      power: "2.1 W (Passive)",
      latency: "0.31 ms (Exact)",
      busTraffic: "0 B/s Off-Die",
      computeEnergyPct: 93,
      ioEnergyPct: 7,
      lockedTrace:
        "M 18 52 H 40 V 22 H 54 V 52 H 100 V 22 H 114 V 52 H 160 V 22 H 174 V 52 H 220 V 22 H 234 V 52 H 280 V 22 H 294 V 52 H 340 V 22 H 354 V 52 H 400 V 22 H 414 V 52 H 442",
      periodLabel: "Δt = 0.31 MS ±0.00 MS // HARD REAL-TIME",
    },
  },
];

export const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: "pcb",
    index: "01",
    shortTitle: "PCB Design",
    title: "High-Speed Multi-Layer PCB Engineering",
    code: "NL-ENG-PCB",
    tagline: "Impedance-controlled boards built for industrial edge environments.",
    executiveSummary:
      "Multi-layer HDI circuit boards designed for clean signal routing, EMC compliance, and wide industrial temperatures.",
    summary:
      "Impedance-controlled 6 to 14-layer HDI layouts engineered in matte-black solder mask with ENIG finish. Every trace length, ground return plane, and PDN decoupling network is co-simulated for EMC compliance.",
    deliverables: [
      "Controlled-impedance differential routing (LVDS, MIPI CSI-2, PCIe, Gigabit Ethernet)",
      "HDI blind and buried via stackups with thermal copper coins and EMI shielding",
      "Full DFM/DFT packages, 3D mechanical clearances, and BOM lifecycle verification",
      "Matte-black LPI solder mask, ENIG finish, IPC-6012 Class 2 and Class 3 readiness",
    ],
    specs: [
      { label: "STACKUP", value: "4-14 LAYER HDI" },
      { label: "FINISH", value: "ENIG // MATTE BLACK" },
      { label: "IMPEDANCE TOL", value: "±5% DIFF PAIR" },
      { label: "THERMAL", value: "-40°C TO +85°C" },
    ],
    coDesignLink:
      "Direct PCB-to-package co-design removes extra breakout layers and cuts parasitic capacitance on BSL-01 sensor ingress rails.",
  },
  {
    id: "modules",
    index: "02",
    shortTitle: "Modules & SoM",
    title: "Component and System-on-Module Manufacturing",
    code: "NL-ENG-SOM",
    tagline: "Drop-in industrial compute and sensor subsystems built for volume.",
    executiveSummary:
      "Standardized 45x45 mm compute modules that let teams prototype on FPGA today and move to BSL-01 silicon without changing their carrier board.",
    summary:
      "Ruggedized Systems-on-Module (SoM), System-in-Package (SiP) assemblies, and calibrated multi-modal sensor front-ends built for field-replaceable modularity.",
    deliverables: [
      "High-density board-to-board mezzanines with locking retention hardware",
      "Integrated PMIC sequencing, power-fail supervision, and hardware root-of-trust",
      "Automated optical inspection (AOI), X-ray BGA validation, and burn-in test jigs",
      "Long-lifecycle industrial silicon sourcing with dual-source passives",
    ],
    specs: [
      { label: "FOOTPRINT", value: "45 x 45 MM SOM" },
      { label: "CONNECTOR", value: "240-PIN HIGH-SPEED" },
      { label: "VALIDATION", value: "100% AOI + X-RAY" },
      { label: "LIFECYCLE", value: "10-YR INDUSTRIAL" },
    ],
    coDesignLink:
      "Shared SoM footprints allow customers to validate on FPGA modules now and drop in BSL-01 silicon later with the same carrier board.",
  },
  {
    id: "silicon",
    index: "03",
    shortTitle: "Silicon & FPGA",
    title: "Custom Chip Design and Basaltium Architecture",
    code: "NL-ENG-SIL",
    tagline: "RTL-to-GDSII specialization where trained weights become physical gates.",
    executiveSummary:
      "Our Basaltium (BSL-01) architecture bakes quantized neural network weights directly into on-chip logic, removing external memory controllers.",
    summary:
      "Cycle-accurate FPGA prototypes moving directly into application-specific Basaltium (BSL-01) silicon. By baking pruned, quantized model weights into the silicon fabric, external VRAM buses and their energy overhead are removed.",
    deliverables: [
      "Cycle-accurate SystemVerilog RTL and FPGA hardware-in-the-loop verification",
      "Hardwired MAC topology synthesis with zero external memory controller",
      "Static timing closure, power-grid IR drop analysis, and DFT scan insertion",
      "MPW shuttle tape-out management, silicon bring-up, and bench characterization",
    ],
    specs: [
      { label: "EXT VRAM", value: "0 MB REQUIRED" },
      { label: "FLOW", value: "FPGA -> ASIC GDSII" },
      { label: "PRECISION", value: "INT4 / INT8 / TERNARY" },
      { label: "LATENCY", value: "< 1 MS DETERMINISTIC" },
    ],
    coDesignLink:
      "Owning the RTL alongside our compiler and PCB stack lets us remove general-purpose bus overhead and match pinouts directly to the board.",
  },
  {
    id: "sdk",
    index: "04",
    shortTitle: "Embedded SDK",
    title: "Bare-Metal Firmware and Weight-to-Silicon Compilers",
    code: "NL-ENG-SDK",
    tagline: "Zero-OS-jitter firmware and deterministic model lowering toolchains.",
    executiveSummary:
      "Compile existing PyTorch or ONNX models into FPGA bitstreams, BSL-01 gate layouts, and bare-metal C or Rust drivers under 64 KB SRAM.",
    summary:
      "Bare-metal C/Rust drivers, minimal RTOS kernels, and the NODUS-CC compiler pipeline that quantizes, prunes, and maps neural network graphs directly into FPGA bitstreams and Basaltium (BSL-01) gate topologies.",
    deliverables: [
      "NODUS-CC graph lowering, quantization-aware pruning, and gate-count estimation",
      "Zero-allocation bare-metal C23 and Rust HALs with WCET timing proofs",
      "Deterministic sensor ingestion pipelines (camera, IMU, radar, CAN-FD)",
      "Hardware-in-the-loop (HIL) regression harness and JTAG/SWD telemetry probes",
    ],
    specs: [
      { label: "RUNTIME", value: "BARE-METAL / RTOS" },
      { label: "FOOTPRINT", value: "< 64 KB SRAM" },
      { label: "INPUT FORMAT", value: "ONNX / PYTORCH" },
      { label: "BOOT TIME", value: "< 12 MS COLD" },
    ],
    coDesignLink:
      "Compiler constraints directly inform silicon datapath widths, keeping logic utilization high across every compiled BSL-01 model.",
  },
  {
    id: "systems",
    index: "05",
    shortTitle: "Integrated Systems",
    title: "Turnkey Autonomous, Industrial and Robotics Hardware",
    code: "NL-ENG-SYS",
    tagline: "Complete edge hardware from silicon die to machined aluminum enclosure.",
    executiveSummary:
      "Sealed, fanless CNC aluminum edge units qualified for shock, vibration, and wide temperatures in aerial and factory deployments.",
    summary:
      "End-to-end delivery of sealed, passively cooled edge compute nodes built for robotics, aerial autonomy, defense inspection, and high-speed factory vision where cloud links are unavailable.",
    deliverables: [
      "CNC-machined passive heatsink enclosures with IP65 and IP67 sealing",
      "Shock, vibration, and thermal soak qualification for mobile platforms",
      "Field deployment images with signed offline updates",
      "Turnkey integration connecting custom sensors, actuators, and compute",
    ],
    specs: [
      { label: "COOLING", value: "100% PASSIVE CONDUCTION" },
      { label: "CONNECTIVITY", value: "100% OFFLINE AUTONOMY" },
      { label: "ENCLOSURE", value: "IP67 CNC ALUMINUM" },
      { label: "POWER INPUT", value: "9-36V WIDE DC" },
    ],
    coDesignLink:
      "Building all five layers inside one engineering team compresses multi-vendor integration schedules into a single development loop.",
  },
];

export const HARDWARE_LINEUP: HardwareItem[] = [
  {
    id: "basaltium",
    partNumber: "BSL-01",
    name: "BASALTIUM",
    category: "Hardwired Edge AI Silicon",
    status: "PHASE 03 // COMING SOON",
    statusTone: "ash",
    summary:
      "Phase 03 target architecture for low-bit Edge AI silicon—planned after Phase 01 open-source quantization and Phase 02 FPGA validation.",
    keyMetricLabel: "ROADMAP STAGE",
    keyMetricValue: "Phase 03",
    formFactor: "Target Package: Compact QFN / Edge Module",
    revision: "CONCEPT · TARGET SPEC",
    description:
      "Basaltium (BSL-01) is Nodus Labs' Phase 03 custom Edge AI silicon roadmap. Rather than relying on high-bandwidth external DRAM buses, it aims to pair the 1.58-bit ternary PTQ theory proven in Phase 01 and the programmable hardware demos built in Phase 02 into a compact, passively cooled embedded inference architecture.",
    parameters: [
      { label: "Model / Roadmap ID", value: "BSL-01 (Basaltium Phase 03 Silicon Concept)" },
      { label: "Current Status", value: "Coming Soon — Follows Phase 01 Compiler & Phase 02 FPGA" },
      { label: "Architecture Goal", value: "On-Chip Weight-Stationary Low-Bit Fabric" },
      { label: "Memory Strategy", value: "Minimal / Eliminated External DRAM Dependency (Target)" },
      { label: "Precision Target", value: "1.58-Bit Ternary ({-1, 0, +1}) / Ultra-Low-Bit (Nodus Compiler)" },
      { label: "Thermal Envelope Goal", value: "Low-Power Passive Cooling for Embedded Enclosures" },
      { label: "Latency Objective", value: "Predictable, Deterministic Real-Time Edge Execution" },
      { label: "Validation Path", value: "Phase 01 Freestanding C99/MCU -> Phase 02 FPGA -> Phase 03 Silicon" },
      { label: "Target Environment", value: "Industrial & Offline Embedded Edge Systems" },
    ],
    pinoutSummary: [
      { group: "PWR // RAIL", pins: "01-08, 49-56", detail: "0.8V Core, 1.8V IO, Isolated AGND/DGND" },
      { group: "CTL // HOST", pins: "09-16", detail: "QSPI 100MHz, I2C Fast-Mode+, JTAG, nRST" },
      { group: "INGRESS // IO", pins: "17-32", detail: "4-Lane LVDS / Parallel CMOS Sensor Direct Bus" },
      { group: "EGRESS // DET", pins: "33-48", detail: "Deterministic Output Bus, IRQ_DONE, Watchdog" },
    ],
    targetApplications: [
      "High-speed industrial vision and defect sorting",
      "Autonomous drone obstacle avoidance",
      "Sub-millisecond motor and vibration anomaly detection",
      "Offline perimeter sensing and acoustic classification",
    ],
  },
];

export const APPLICATION_CASES: ApplicationCase[] = [
  {
    id: "aerial-robotics",
    category: "Autonomy",
    title: "Aerial and Mobile Robotics",
    summary:
      "On-board obstacle avoidance and perception within tight battery and weight limits, with no active fan or thermal throttling.",
    metric: "1.6 W",
    metricLabel: "Typical passive draw",
  },
  {
    id: "industrial-vision",
    category: "Manufacturing",
    title: "High-Speed Factory Vision",
    summary:
      "Inspect thousands of parts per minute with fixed, clock-locked timing directly off the camera link.",
    metric: "0.42 ms",
    metricLabel: "Fixed frame latency",
  },
  {
    id: "predictive-motors",
    category: "Industrial IoT",
    title: "Motor and Vibration Control",
    summary:
      "Catch bearing and actuator faults at 10 kHz inside sealed industrial housings before downtime occurs.",
    metric: "0.18 ms",
    metricLabel: "Anomaly response time",
  },
  {
    id: "offline-sensing",
    category: "Critical Edge",
    title: "Air-Gapped Field Sensing",
    summary:
      "Completely offline classification for remote infrastructure and defense inspection with no external network dependency.",
    metric: "0 MB",
    metricLabel: "External RAM footprint",
  },
];
