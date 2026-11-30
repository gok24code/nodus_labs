export interface OpenRole {
  id: string;
  index: string;
  title: string;
  area: string;
  engagement: string;
  summary: string;
  focus: string[];
}

export const OPEN_ROLES: OpenRole[] = [
  {
    id: "rtl-fpga",
    index: "01",
    title: "RTL & FPGA Silicon Engineer",
    area: "Silicon Architecture",
    engagement: "Core Team / Collaborator",
    summary:
      "Design and verify fixed-function systolic datapaths in SystemVerilog for Basaltium (BSL-01), moving cycle-accurate FPGA prototypes toward ASIC tape-out.",
    focus: [
      "SystemVerilog RTL, timing closure, and FPGA bring-up",
      "Fixed-point INT4 / INT8 / ternary MAC datapath design",
      "Hardware-in-the-loop verification against golden models",
    ],
  },
  {
    id: "embedded-compiler",
    index: "02",
    title: "Embedded Firmware & Compiler Engineer",
    area: "Toolchain & Bare-Metal",
    engagement: "Core Team / Collaborator",
    summary:
      "Build the NODUS-CC lowering pipeline that maps PyTorch and ONNX graphs into gate topologies, alongside deterministic bare-metal C and Rust drivers.",
    focus: [
      "Graph folding, pruning, and quantization-aware compilation",
      "Zero-allocation bare-metal C23 / Rust HALs under 64 KB SRAM",
      "Low-jitter camera, IMU, and industrial bus ingestion",
    ],
  },
  {
    id: "pcb-hardware",
    index: "03",
    title: "High-Speed PCB & Hardware Engineer",
    area: "Boards & Systems",
    engagement: "Core Team / Project Partner",
    summary:
      "Own 6 to 14-layer HDI carrier boards, 45x45 mm SoM footprints, power delivery integrity, and passive thermal enclosures for real-world field testing.",
    focus: [
      "Impedance-controlled LVDS, MIPI CSI-2, and PCIe routing",
      "PDN decoupling, EMC design, and bench bring-up",
      "Passive CNC aluminum thermal packaging",
    ],
  },
  {
    id: "edge-ml",
    index: "04",
    title: "Edge ML & Quantization Researcher",
    area: "Model Co-Design",
    engagement: "Research Partner / Core Team",
    summary:
      "Co-design compact vision, acoustic, and control networks specifically tailored for hardwired zero-VRAM silicon rather than cloud GPUs.",
    focus: [
      "Structured sparsity, INT4, and 1.58-bit ternary training",
      "Accuracy-vs-gate-count Pareto optimization",
      "Real-time edge benchmarks for robotics and industrial vision",
    ],
  },
  {
    id: "research-collab",
    index: "05",
    title: "Research Collaborator / Open Application",
    area: "Co-Build & Fellowship",
    engagement: "Open Collaboration",
    summary:
      "Working on custom silicon, robotics, embedded systems, or hardware-aware AI and want to build something concrete together? Tell us what you have built.",
    focus: [
      "University labs, thesis collaborations, and independent builders",
      "Hardware startups exploring joint prototypes with BSL-01",
      "Founding-stage engineers who prefer direct ownership over bureaucracy",
    ],
  },
];

export const COLLABORATION_TYPES = [
  "Core Team / Full-Time",
  "Project / Research Partner",
  "Part-Time / Advisory",
] as const;

export type CollaborationType = (typeof COLLABORATION_TYPES)[number];
