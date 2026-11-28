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
  status: "R&D // FPGA PROTOTYPE" | "PRE-PRODUCTION" | "ENGINEERING SAMPLE" | "ALPHA TOOLCHAIN";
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

export const KLAST_CALLOUTS: PinoutCallout[] = [
  {
    id: "weight-matrix",
    code: "HWM-01",
    label: "HARDWIRED WEIGHT MATRIX",
    domain: "SILICON CORE",
    summary:
      "Quantized model weights etched directly as metal-layer logic & ROM cells. Eliminates DRAM fetch cycles entirely.",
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
    pinRange: "PINS 25–40 (EAST BANK)",
  },
  {
    id: "vcc-rail",
    code: "PWR-0V8",
    label: "VCC",
    domain: "POWER",
    summary:
      "Isolated core and I/O power domains engineered for deterministic thermal budgets without active fan assemblies.",
    spec: "0.8V CORE / 1.8V IO // < 2.5W TDP",
    pinRange: "PINS 01–08, 49–56",
  },
  {
    id: "spi-i2c",
    code: "CTL-BUS",
    label: "SPI/I2C",
    domain: "CONTROL",
    summary:
      "Low-overhead host telemetry, watchdog supervision, and deterministic boot configuration interface.",
    spec: "QSPI 100 MHz // I2C 3.4 MHz // JTAG",
    pinRange: "PINS 09–16 (WEST BANK)",
  },
];

export const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: "pcb",
    index: "01",
    shortTitle: "PCB DESIGN",
    title: "High-Speed Multi-Layer PCB Engineering",
    code: "NL-ENG-PCB",
    tagline: "Signal-integrity-first board architecture for harsh edge deployments.",
    summary:
      "Impedance-controlled 6 to 14-layer HDI layouts engineered in matte-black solder mask with ENIG surface finish. Every trace length, ground return plane, and PDN decoupling network is co-simulated for deterministic EMC compliance.",
    deliverables: [
      "Controlled-impedance differential routing (LVDS, MIPI CSI-2, PCIe, Gigabit Ethernet)",
      "HDI blind/buried via stackups with thermal copper coins and EMI shielding",
      "Full DFM/DFT packages, 3D mechanical step clearances, and BOM lifecycle scrubbing",
      "Matte-black LPI solder mask, ENIG finish, IPC-6012 Class 2 & Class 3 readiness",
    ],
    specs: [
      { label: "STACKUP", value: "4–14 LAYER HDI" },
      { label: "FINISH", value: "ENIG // MATTE BLACK" },
      { label: "IMPEDANCE TOL", value: "±5% DIFF PAIR" },
      { label: "THERMAL", value: "-40°C TO +85°C" },
    ],
    coDesignLink:
      "Direct PCB-to-package co-design removes redundant breakout layers and minimizes parasitic capacitance on Klast-E1 sensor ingress rails.",
  },
  {
    id: "modules",
    index: "02",
    shortTitle: "MODULES & SOM",
    title: "Component & System-on-Module Manufacturing",
    code: "NL-ENG-SOM",
    tagline: "Drop-in industrial compute and sensor subsystems built for volume.",
    summary:
      "Ruggedized Systems-on-Module (SoM), System-in-Package (SiP) assemblies, and calibrated multi-modal sensor front-ends. Designed for field-replaceable modularity without sacrificing mechanical or thermal envelope.",
    deliverables: [
      "High-density board-to-board mezzanines with locking retention hardware",
      "Integrated PMIC sequencing, power-fail supervision, and hardware root-of-trust",
      "Automated optical inspection (AOI), X-ray BGA validation, and burn-in test jigs",
      "Long-lifecycle industrial silicon sourcing with dual-source passives",
    ],
    specs: [
      { label: "FOOTPRINT", value: "45 × 45 MM SOM" },
      { label: "CONNECTOR", value: "240-PIN HIGH-SPEED" },
      { label: "VALIDATION", value: "100% AOI + X-RAY" },
      { label: "LIFECYCLE", value: "10-YR INDUSTRIAL" },
    ],
    coDesignLink:
      "Standardized SOM footprints allow customers to prototype on FPGA modules today and drop in Klast-E1 hardwired ASIC silicon tomorrow without carrier redesign.",
  },
  {
    id: "silicon",
    index: "03",
    shortTitle: "SILICON & FPGA",
    title: "Custom Chip Design & Klast Hardwired Architecture",
    code: "NL-ENG-SIL",
    tagline: "RTL-to-GDSII specialization where trained weights become physical gates.",
    summary:
      "Deterministic FPGA prototypes transitioning directly into application-specific Klast silicon. By permanently baking pruned, quantized model weights into the silicon fabric, external VRAM buses and their energy overhead disappear.",
    deliverables: [
      "Cycle-accurate SystemVerilog RTL & FPGA hardware-in-the-loop verification",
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
      "Owning the RTL architecture alongside our compiler and PCB stack lets us strip away general-purpose bus bloat and optimize pin assignments directly for the physical carrier.",
  },
  {
    id: "sdk",
    index: "04",
    shortTitle: "EMBEDDED SDK",
    title: "Bare-Metal Firmware & Weight-to-Silicon Compilers",
    code: "NL-ENG-SDK",
    tagline: "Zero-OS-jitter firmware and deterministic model lowering toolchains.",
    summary:
      "From bare-metal C/Rust drivers and minimal RTOS kernels to the NODUS-CC compiler pipeline that quantizes, prunes, and maps neural network graphs directly into FPGA bitstreams and Klast hardwired gate topologies.",
    deliverables: [
      "NODUS-CC graph lowering, quantization-aware pruning, and gate-count estimation",
      "Zero-allocation bare-metal C23 / Rust HALs with strict WCET timing proofs",
      "Deterministic sensor ingestion pipelines (camera, IMU, radar, industrial CAN-FD)",
      "Hardware-in-the-loop (HIL) regression harness and JTAG/SWD telemetry probes",
    ],
    specs: [
      { label: "RUNTIME", value: "BARE-METAL / RTOS" },
      { label: "FOOTPRINT", value: "< 64 KB SRAM" },
      { label: "INPUT FORMAT", value: "ONNX / PYTORCH" },
      { label: "BOOT TIME", value: "< 12 MS COLD" },
    ],
    coDesignLink:
      "Compiler constraints directly inform silicon datapath widths—guaranteeing models compiled in NODUS-CC achieve near-100% logic utilization on Klast-E1.",
  },
  {
    id: "systems",
    index: "05",
    shortTitle: "INTEGRATED SYSTEMS",
    title: "Turnkey Autonomous, Industrial & Robotics Hardware",
    code: "NL-ENG-SYS",
    tagline: "Complete edge hardware from silicon die to machined aluminum enclosure.",
    summary:
      "End-to-end delivery of sealed, passively cooled edge compute nodes ready for robotics, aerial autonomy, defense inspection, and high-speed factory vision where cloud connectivity is unavailable or unacceptable.",
    deliverables: [
      "CNC-machined passive heatsink enclosures (IP65 / IP67 environmental sealing)",
      "Shock, vibration, and thermal soak qualification for mobile platforms",
      "Deterministic field deployment images with signed offline updates",
      "Turnkey system integration bridging custom sensors, actuators, and compute",
    ],
    specs: [
      { label: "COOLING", value: "100% PASSIVE CONDUCTION" },
      { label: "CONNECTIVITY", value: "100% OFFLINE AUTONOMY" },
      { label: "ENCLOSURE", value: "IP67 CNC ALUMINUM" },
      { label: "POWER INPUT", value: "9–36V WIDE DC" },
    ],
    coDesignLink:
      "Vertical integration across all five layers compresses multi-vendor integration schedules from 18 months to a single cohesive engineering loop.",
  },
];

export const HARDWARE_LINEUP: HardwareItem[] = [
  {
    id: "basaltium",
    partNumber: "NL-BSL-01",
    name: "BASALTIUM",
    category: "Hardwired Edge AI Silicon",
    status: "R&D // FPGA PROTOTYPE",
    statusTone: "copper",
    summary:
      "Application-specific inference die with trained model weights fused directly into silicon logic. Zero external VRAM.",
    keyMetricLabel: "EXTERNAL VRAM",
    keyMetricValue: "0 MB",
    formFactor: "QFN-64 / 9×9mm Package",
    revision: "REV 1.0-PROTO",
    description:
      "Basaltium eliminates the von Neumann memory wall by baking quantized neural network weights directly into on-die combinational and ROM structures. Designed for fixed-function edge perception, anomaly detection, and closed-loop control where deterministic sub-millisecond latency and sub-3W power budgets are non-negotiable.",
    parameters: [
      { label: "Architecture", value: "Hardwired Weight-Stationary Silicon Fabric" },
      { label: "External Memory", value: "0 MB External VRAM / Zero DRAM Controller" },
      { label: "Inference Latency", value: "< 1.0 ms deterministic (zero cache-miss jitter)" },
      { label: "Target Power Envelope", value: "0.8W – 2.5W passive thermal budget" },
      { label: "Numeric Precision", value: "Mixed INT4 / INT8 / Binary-Ternary Fused MAC" },
      { label: "Validation State", value: "Cycle-accurate FPGA prototype & RTL freeze track" },
      { label: "Package / Pitch", value: "64-Lead Matte QFN (0.5mm pitch, exposed thermal pad)" },
      { label: "Operating Temp", value: "-40°C to +105°C Junction (Industrial Grade)" },
    ],
    pinoutSummary: [
      { group: "PWR // RAIL", pins: "01–08, 49–56", detail: "0.8V Core, 1.8V IO, Isolated AGND/DGND" },
      { group: "CTL // HOST", pins: "09–16", detail: "QSPI 100MHz, I2C Fast-Mode+, JTAG, nRST" },
      { group: "INGRESS // IO", pins: "17–32", detail: "4-Lane LVDS / Parallel CMOS Sensor Direct Bus" },
      { group: "EGRESS // DET", pins: "33–48", detail: "Deterministic Output Bus, IRQ_DONE, Watchdog" },
    ],
    targetApplications: [
      "High-speed industrial vision & defect sorting",
      "Autonomous drone obstacle avoidance",
      "Sub-millisecond motor & vibration anomaly detection",
      "Offline perimeter sensing & acoustic classification",
    ],
  },
];
