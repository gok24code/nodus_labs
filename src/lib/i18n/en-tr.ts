import type { TranslationDictionary } from "./types";

export const en: TranslationDictionary = {
  nav: {
    overview: "Overview",
    phase1: "Quantizer & Compiler",
    phase2: "FPGA Demos",
    phase3: "Basaltium",
    contributors: "Contributors",
    join: "Join Us",
    partnerCta: "Partner With Us",
    menu: "Menu",
    close: "Close",
    soonTag: "Soon",
    liveTag: "Phase 01",
    languageLabel: "Language",
    github: "GitHub",
  },
  comingSoon: {
    title: "Coming Soon",
    subtitle: "we're workin' on it.",
    phase2Badge: "Phase 02 / FPGA Demos",
    phase3Badge: "Phase 03 / Basaltium Silicon",
    phase2Note:
      "FPGA hardware validation demos bridging our compiler to dedicated silicon are currently under active development.",
    phase3Note:
      "Our custom Basaltium silicon architecture will unlock once Phase 01 quantization and Phase 02 FPGA milestones are complete.",
    explorePhase1: "Explore Phase 01: Quantizer & Compiler",
    backOverview: "Back to Overview",
  },
  home: {
    eyebrow: "Nodus Labs / 3-Phase Roadmap",
    heroTitle: "From 1.58-bit open-source ternary compilers to dedicated edge silicon.",
    heroDescription:
      "We are building edge AI from the ground up in three disciplined stages—starting today with an open-source Model Quantizer and Nodus Compiler that rehabilitates FP16/FP32 models into 1.58-bit ternary ({-1, 0, +1}) and compiles them into zero-dependency freestanding C99 for microcontrollers.",
    heroPrimaryCta: "Explore Phase 01: Compiler",
    heroGithubCta: "GitHub · Apache 2.0",
    heroSecondaryCta: "View 3-Phase Plan",
    heroJoinCta: "Join the team",
    statusRibbonLabel: "Current Focus",
    statusRibbonValue: "Phase 01 — Open-Source on GitHub (Apache 2.0)",
    metrics: [
      {
        value: "Phase 01",
        label: "Active Now",
        detail: "Open-source Model Quantizer & Nodus Compiler (Apache 2.0).",
      },
      {
        value: "1.58-Bit",
        label: "Ternary PTQ Core",
        detail: "Block FWHT + Lloyd-Max + Hessian-GPTQ without retraining.",
      },
      {
        value: "C99 MCU",
        label: "Zero-Libc Runtime",
        detail: "Freestanding, malloc-free, multiplication-free MCU inference.",
      },
      {
        value: "3 Stages",
        label: "Software to Silicon",
        detail: "Open compiler first, then FPGA demos, then Basaltium.",
      },
    ],
    roadmapEyebrow: "Three-Phase Execution Plan",
    roadmapTitle: "One coherent path from algorithms to custom silicon.",
    roadmapSubtitle:
      "Each phase directly proves the next. Our team is focused intensively on Phase 01 while Phase 02 and Phase 03 remain locked until their milestones are ready.",
    phases: [
      {
        code: "PHASE 01",
        status: "Live · Apache 2.0 Open-Source",
        isActive: true,
        title: "Model Quantizer & Nodus Compiler",
        summary:
          "An open-source PTQ compiler that rehabilitates pre-trained FP16/FP32 models into 1.58-bit ternary ({-1, 0, +1}) via block-diagonal FWHT and Hessian-GPTQ—emitting 2-bit packed .nodus binaries (~16× FP32 compression) and a zero-libc freestanding C99 microcontroller runtime.",
        highlights: [
          "Block-diagonal FWHT + Lloyd-Max + Cholesky-Schur 1.58-bit GPTQ (no retraining)",
          "Zero-dependency freestanding C99 runtime with multiplication-free int32 inference",
          "Published open-source on GitHub under the Apache 2.0 license with full research report",
        ],
        cta: "Inspect Phase 01",
        href: "/compiler",
      },
      {
        code: "PHASE 02",
        status: "Coming Soon",
        isActive: false,
        title: "FPGA Hardware Demos",
        summary:
          "Real hardware demonstrations programming FPGA boards with Nodus compilation methods—validating our architecture one tangible step closer to Basaltium.",
        highlights: [
          "FPGA board programming & cycle-level validation",
          "Bridge between Nodus Compiler IR and physical hardware",
          "Locked preview while Phase 01 foundations are finalized",
        ],
        cta: "Preview Phase 02",
        href: "/fpga",
      },
      {
        code: "PHASE 03",
        status: "Coming Soon",
        isActive: false,
        title: "Basaltium Silicon",
        summary:
          "Our dedicated Edge AI chip architecture—built on the quantization, compiler, and FPGA proof points established across Phases 01 and 02.",
        highlights: [
          "Custom hardwired Edge AI silicon roadmap",
          "Co-designed with the Nodus Compiler & FPGA pipeline",
          "Currently gated behind Coming Soon",
        ],
        cta: "Preview Phase 03",
        href: "/basaltium",
      },
    ],
    visionEyebrow: "Why Start With Phase 01",
    visionTitle: "Solve extreme model compression before taping out silicon.",
    visionSubtitle:
      "Running capable language models on tiny microcontrollers demands rethinking quantization itself. Everything we prove in the Nodus Quantizer & Compiler becomes the mathematical backbone of our future FPGA and silicon work.",
    visionPillars: [
      {
        index: "01",
        tag: "FWHT Outliers",
        title: "Block-Diagonal FWHT Outlier Spreading",
        description:
          "Emergent LLM channel outliers collapse naive sub-2-bit quantization. Our O(n log b) Sylvester Walsh-Hadamard transform drops kurtosis from 197.40 to 2.97 and recovers +2.56 effective INT8 bits.",
      },
      {
        index: "02",
        tag: "1.58-Bit PTQ",
        title: "Ternary Rehabilitation Without Retraining",
        description:
          "Combining Lloyd-Max optimal thresholds, Cholesky-Schur Hessian-GPTQ, and closed-form γ* scaling achieves 0.9781 cosine similarity (+13.86 dB SNR over naive RTN) under severe 75× outliers.",
      },
      {
        index: "03",
        tag: "Freestanding C99",
        title: "Multiplication-Free, Zero-Libc MCU Runtime",
        description:
          "Unlike C++17 runtimes that rely on INT8 MACs, Nodus compiles into 2-bit packed .nodus binaries (~16× FP32) executed by pure freestanding C99 (<stdint.h> & <stddef.h> only) with static NodusArena SRAM.",
      },
      {
        index: "04",
        tag: "Open Source",
        title: "Bit-Exact & Open on GitHub (Apache 2.0)",
        description:
          "Verified at 0.0 maximum IEEE-754 difference between the compiled C99 engine and Python simulator—published openly under Apache 2.0 alongside our full research report.",
      },
    ],
    bridgeEyebrow: "Open Research & Collaboration",
    bridgeTitle: "Interested in 1.58-bit PTQ, FWHT/GPTQ, or freestanding C99 MCU AI?",
    bridgeDescription:
      "Nodus Compiler is live on GitHub under Apache 2.0 with a full mathematical and empirical report. Inspect the codebase, read the PDF paper, or collaborate with our team.",
    bridgePrimaryCta: "Explore Quantizer & Compiler",
    bridgeSecondaryCta: "Join or Collaborate",
  },
  compiler: {
    breadcrumbCurrent: "Phase 01 · Quantizer & Compiler",
    eyebrow: "Phase 01 / Open-Source Initiative",
    statusPill: "Open-Source on GitHub · Apache 2.0",
    title: "Model Quantizer & Nodus Compiler.",
    subtitle:
      "An Apache 2.0 post-training quantization (PTQ) compiler that rehabilitates pre-trained FP16/FP32 linear layers into 1.58-bit ternary ({-1, 0, +1}) using block-diagonal FWHT and Hessian-GPTQ—compiling directly into 2-bit packed .nodus binaries and a zero-libc, malloc-free, multiplication-free freestanding C99 runtime for microcontrollers.",
    githubCta: "View on GitHub",
    paperCta: "Research Report (PDF)",
    paperShortLabel: "nodus_documentary_en.pdf · Research Report (EN)",
    primaryCta: "Collaborate on Phase 01",
    secondaryCta: "Contact the team",
    specsStrip: [
      { label: "Quantization", value: "1.58-Bit Ternary PTQ" },
      { label: "Runtime Engine", value: "Freestanding C99 (No libc)" },
      { label: "Flash Compression", value: "~16× FP32 (.nodus v1)" },
      { label: "License Model", value: "Apache 2.0 (GitHub)" },
    ],
    pipelineEyebrow: "Verified Architecture",
    pipelineTitle: "End-to-end 1.58-bit PTQ rehabilitation and C99 lowering.",
    pipelineSubtitle:
      "Every stage below is mathematically proven, source-code audited, and verified at 0.0 max IEEE-754 error between the Python simulator and compiled freestanding C99 runtime.",
    pipelineBadge: "W1.58A8 · ZERO-LIBC C99 · APACHE 2.0",
    pipelineStages: [
      {
        step: "01",
        title: ".safetensors & .onnx",
        detail: "Pure Python frontend (FP32/FP16/BF16) with ModelIR & static SRAM budget planning",
      },
      {
        step: "02",
        title: "Block-Diagonal FWHT",
        detail: "O(n log b) Sylvester Hadamard rotation spreading outliers (κ: 197.40 → 2.97)",
      },
      {
        step: "03",
        title: "Lloyd-Max + GPTQ",
        detail: "Optimal ternary threshold (1.224σ), Cholesky-Schur Hessian-GPTQ & closed-form γ*",
      },
      {
        step: "04",
        title: ".nodus 2-Bit Pack",
        detail: "32-byte aligned .nodus v1 binary (~16× FP32 compression) & static NodusArena",
      },
      {
        step: "05",
        title: "Freestanding C99",
        detail: "Zero-libc, malloc-free, multiplication-free int32 (+ / -) engine for MCUs",
      },
    ],
    benchmarksEyebrow: "Research Report & Empirical Ablation",
    benchmarksTitle: "Audited source code and 10-seed ablation results.",
    benchmarksSubtitle:
      "Measured directly on the real Nodus Compiler pipeline and compiled C99 runtime under dynamic INT8 activations (ESP32, STM32, RP2040, ARM Cortex-M, RISC-V). Open the full 9-page PDF report for proofs, theorems, and ablation tables.",
    benchmarks: [
      {
        metric: "0.9781",
        label: "Cosine @ 75× Outliers",
        detail: "14.22 ± 0.82 dB SNR (+13.86 dB over naive 1.58b RTN at 0.6590); 0.00017 unseen gap.",
      },
      {
        metric: "15.99×",
        label: "FP32 Flash Compression",
        detail: "2-bit packed, 32B-aligned .nodus v1 binary (up to 16.00× on 40M–358M models; ~8× FP16).",
      },
      {
        metric: "0.0",
        label: "Max |C99 − Python|",
        detail: "100% IEEE-754 bit-exact match across 4 geometries; 0 warnings with -ffreestanding.",
      },
      {
        metric: "0 MACs",
        label: "No MatMul Multiplies",
        detail: "Pure int32_t add/subtract inner loop, proven overflow-safe up to d_in ≤ 16,909,320.",
      },
    ],
    pillarsEyebrow: "Core Engineering Foundations",
    pillarsTitle: "What makes Nodus Compiler different.",
    pillarsSubtitle:
      "Built as a mathematically grounded, zero-dependency compiler stack—bridging pre-trained FP16/FP32 weights to real microcontroller memory and energy budgets without retraining.",
    pillars: [
      {
        index: "01",
        tag: "No Retraining (PTQ)",
        title: "1.58-Bit Ternary Without QAT From Scratch",
        description:
          "Unlike BitNet b1.58 which requires training from scratch over billions of tokens, Nodus rehabilitates existing FP16/FP32 layers via block-diagonal FWHT + Lloyd-Max + Hessian-GPTQ.",
      },
      {
        index: "02",
        tag: "Outlier Resilience",
        title: "FWHT Gaussianization & Cholesky-Schur GPTQ",
        description:
          "Block-diagonal Sylvester FWHT suppresses 75×/55× activation and 18× weight outliers (kurtosis 197.40 → 2.97), unlocking stable Cholesky-Schur GPTQ compensation and +2.56 effective INT8 bits.",
      },
      {
        index: "03",
        tag: "Zero-Libc C99",
        title: "Freestanding C99 & Multiplication-Free Inference",
        description:
          "Requires only <stdint.h> and <stddef.h>—no libc, no C++17 runtime, no malloc. Ternary weights replace MatMul multiplications with int32_t add/sub inside a static NodusArena SRAM buffer.",
      },
      {
        index: "04",
        tag: "Bit-Exact & Open",
        title: "100% IEEE-754 Verified Under Apache 2.0",
        description:
          "Every compiled C99 kernel matches the Python simulator with 0.0 maximum difference and passes strict -std=c99 -Wall -Wextra -Werror -pedantic -ffreestanding checks on GitHub.",
      },
    ],
    openSourceEyebrow: "Open-Source Repository & Technical Paper",
    openSourceTitle: "Open-source on GitHub with full academic documentation.",
    openSourceBody:
      "The Nodus Compiler source code is publicly available on GitHub under Apache 2.0 alongside our complete 9-page research report covering mathematical proofs (Theorems 1–4), source-code verification audit, and 10-seed ablation benchmarks.",
    openSourcePoints: [
      "Public GitHub repository live at github.com/gok24code/nodus_compiler (Apache 2.0)",
      "Full 9-page research report (nodus_documentary.pdf) with theorems, code audit & ablation charts",
      "Open to external contributors working on autoregressive C99 Transformer kernels & real-LLM benchmarks",
    ],
    openSourceStatusLabel: "GitHub Repository · Apache 2.0",
    openSourceStatusValue: "Source code & research report live",
    openSourceNote:
      "Explore the source code on GitHub, open the 9-page technical report PDF in a new tab, or reach out to collaborate on 1.58-bit PTQ and freestanding C99 kernels.",
    openSourceJoinCta: "Join as a contributor",
    openSourceContactCta: "Get in touch",
    nextPhasesTitle: "What follows after Phase 01",
    nextPhase2Label: "Phase 02 · FPGA Demos",
    nextPhase3Label: "Phase 03 · Basaltium Silicon",
  },
  fpga: {
    eyebrow: "Phase 02 / Hardware Prototyping",
    title: "FPGA Demos on the road to Basaltium.",
    subtitle:
      "Translating Nodus Labs' 1.58-bit ternary compilation and multiplication-free datapaths onto programmable FPGA hardware boards.",
    cards: [
      {
        tag: "DEMO 01",
        title: "1.58-Bit Ternary Inference on FPGA",
        metric: "RTL · Bitstream",
        detail: "Hardware verification of multiplication-free ternary datapaths on evaluation FPGA boards.",
      },
      {
        tag: "DEMO 02",
        title: "Nodus Compiler to Bitstream Flow",
        metric: "IR → FPGA",
        detail: "Direct lowering from compiled graph representations to programmable logic.",
      },
      {
        tag: "DEMO 03",
        title: "Power & Latency Bench Telemetry",
        metric: "Hardware-in-Loop",
        detail: "Measured real-board performance bridging software models to dedicated silicon.",
      },
    ],
  },
  partner: {
    eyebrow: "Contact",
    title: "Talk directly with our engineering team.",
    description:
      "Whether you are following our open-source Model Quantizer & Nodus Compiler, exploring a research partnership, or interested in our 3-phase hardware roadmap, your note goes straight to our founders and engineers.",
    rows: [
      { label: "Current focus", value: "Phase 01 · Quantizer & Compiler" },
      { label: "Upcoming stages", value: "Phase 02 FPGA → Phase 03 Basaltium" },
      { label: "Typical response", value: "Under 24 hours" },
      { label: "Confidentiality", value: "Mutual NDA ready" },
    ],
    exploreCompilerText: "Want to inspect what we are building right now?",
    exploreCompilerLink: "Explore Phase 01: Quantizer & Compiler →",
    wantBuildText: "Want to research or build alongside our team?",
    wantBuildLink: "Join or collaborate →",
    formTitle: "Send an inquiry",
    nameLabel: "Name",
    orgLabel: "Organization",
    emailLabel: "Work email",
    phoneLabel: "Phone / WhatsApp",
    optionalTag: "(optional)",
    fastResponseTag: "Fast response",
    phoneHint: "Add your WhatsApp number for faster direct feedback.",
    topicLabel: "Topic",
    tracks: [
      {
        id: "BSL-01 Early Access",
        label: "Phase 01 & Research",
        desc: "Quantizer, compiler, 1.58-bit PTQ & freestanding C99",
      },
      {
        id: "Investment & Strategic",
        label: "Investment & Strategic",
        desc: "Institutional investors and strategic partners",
      },
      {
        id: "Custom Hardware & PCB",
        label: "Embedded & Roadmap",
        desc: "MCU deployment, future FPGA & hardware tracks",
      },
    ],
    messageLabel: "Project details",
    messagePlaceholder:
      "Share your research interest, collaboration idea, or questions about our 3-phase roadmap...",
    footerNote: "Sent directly to Nodus Labs founders and engineering leads.",
    submitButton: "Send inquiry",
    submittingButton: "Sending...",
    receiptTitle: "Inquiry received",
    receiptContact: "Contact",
    receiptTopic: "Topic",
    receiptStatus: "Status",
    receiptStatusValue: "Queued for engineering review",
    receiptMessage: "Message",
    receiptFooter: "We will reply directly within 24 hours.",
    sendAnother: "Send another message",
    validation: {
      name: "Please enter your name (at least 2 characters).",
      org: "Please enter your company, lab, or fund name.",
      email: "Please enter a valid work email address.",
      phone: "Please enter a valid phone or WhatsApp number (include country code).",
      message: "Please include a short summary of your project or inquiry (min 12 chars).",
      network: "Network error while sending your inquiry. Please try again.",
      generic: "Unable to send your inquiry right now. Please try again.",
    },
  },
  join: {
    breadcrumbCurrent: "Join & Collaborate",
    eyebrow: "Nodus Labs / Careers & Collaborations",
    title: "Build from 1.58-bit compilers to custom silicon.",
    description:
      "We are a focused engineering team currently building Phase 01—our open-source 1.58-bit ternary Model Quantizer & Nodus Compiler for microcontrollers—on the road to FPGA demos and Basaltium silicon. If you enjoy hard problems from first principles, we would like to hear from you.",
    primaryCta: "Apply or collaborate",
    secondaryCta: "Explore Phase 01",
    principles: [
      {
        title: "Direct ownership",
        detail:
          "Small engineering team where each person owns real quantization methods, compiler passes, or hardware blocks from theory to working artifact.",
      },
      {
        title: "Full-stack depth",
        detail:
          "Work across 1.58-bit ternary PTQ theory, FWHT/Hessian-GPTQ lowering, freestanding C99 MCU runtimes, and our future FPGA and silicon stages.",
      },
      {
        title: "Open to builders",
        detail:
          "Whether you want a core role or a focused research collaboration on Phase 01, we read every technical note directly.",
      },
    ],
    tracksEyebrow: "Open Tracks",
    tracksTitle: "Roles and research collaborations.",
    tracksSubtitle:
      "Select a track below to pre-fill the application form, or submit an open note if your work spans multiple layers.",
    selectedBtn: "Selected ↓",
    applyBtn: "Apply →",
    formEyebrow: "Apply or Collaborate",
    formTitle: "Show us what you have built.",
    formDescription:
      "We care much more about real code, papers, quantization experiments, compilers, or hardware you have shipped than polished resumes.",
    formCardTitle: "Submit an application",
    reviewRows: [
      { label: "Review process", value: "Direct founder review" },
      { label: "Collaboration style", value: "Remote / Hybrid lab" },
      { label: "Response time", value: "Under 48 hours" },
    ],
    fullName: "Full name",
    roleTrack: "Role / Track",
    collabQuestion: "How would you like to work together?",
    email: "Email",
    phone: "Phone / WhatsApp",
    profile: "GitHub, LinkedIn, or portfolio",
    noteLabel: "What have you built, or how would you like to contribute?",
    notePlaceholder:
      "Share a concrete project (quantization research, compiler pass, freestanding C99/MCU work, FPGA/RTL, or ML paper)...",
    footerNote: "Read directly by Nodus Labs founders. No automated screening.",
    sendBtn: "Send application",
    sendingBtn: "Sending...",
    receiptTitle: "Application received",
    receiptFooter: "Thanks for reaching out. We will follow up directly.",
    submitAnother: "Submit another note",
  },
  contributors: {
    breadcrumbCurrent: "Contributors Network",
    eyebrow: "Nodus Labs / Global Network",
    title: "Global contributors & core team.",
    description:
      "Verified participating organizations and core Nodus Labs builders advancing our 3-phase open-source quantization, FPGA, and edge silicon roadmap worldwide.",
    totalNetwork: "Total Network",
    participants: "Participants",
    coreTeam: "Core Team",
    footprint: "Footprint",
    citiesLabel: "cities",
    countriesLabel: "countries",
    joinNetworkCta: "Join the Nodus network",
    allNetwork: "All Network",
    searchPlaceholder: "Filter by name, nickname, role, city...",
    focusedHub: "Focused Hub",
    regionalDensity: "Regional Density",
    activeCityHubs: "Active City Hubs",
    allCities: "All cities",
    verifiedDirectory: "Verified Directory",
    globalRoster: "Global Roster",
    resetFilters: "Reset all filters",
    emptyTitle: "No verified contributors published yet.",
    emptySub:
      "Verified organizations and Nodus Labs core team hubs will be listed here live.",
    noMatchTitle: "No contributors matched your filter.",
    noMatchSub: "Try clearing your search term or switching back to All Network.",
    locate: "Locate →",
    mapHint:
      "Switch between Global View and Detailed View to zoom into countries and inspect individual city hubs.",
    globalView: "Global View",
    detailedView: "Detailed View",
    zoomToCity: "Zoom in",
  },
  footer: {
    tagline:
      "Three-phase edge AI engineering: open-source 1.58-bit ternary compiler, FPGA hardware demos, and future Basaltium silicon.",
    rights: "Nodus Labs. All rights reserved.",
    roadmapBadge: "Phase 01 Active · Phase 02 & 03 Coming Soon",
  },
  academicSupport: {
    badge: "Academic Support",
    shortInstitution: "ISUBÜ · Dept. of Computer Engineering",
    statement:
      "This project is academically supported by the Department of Computer Engineering, Faculty of Technology, Isparta University of Applied Sciences.",
  },
};

export const tr: TranslationDictionary = {
  nav: {
    overview: "Genel Bakış",
    phase1: "Quantizer & Compiler",
    phase2: "FPGA Demoları",
    phase3: "Basaltium",
    contributors: "Katkıcılar",
    join: "Bize Katıl",
    partnerCta: "İletişime Geç",
    menu: "Menü",
    close: "Kapat",
    soonTag: "Yakında",
    liveTag: "Aşama 01",
    languageLabel: "Dil",
    github: "GitHub",
  },
  comingSoon: {
    title: "Coming Soon",
    subtitle: "we're workin' on it.",
    phase2Badge: "Aşama 02 / FPGA Demoları",
    phase3Badge: "Aşama 03 / Basaltium Silikon",
    phase2Note:
      "Kendi derleyici yöntemlerimizle FPGA kartlarını programlayarak Basaltium'a yaklaştığımız donanım demoları aktif geliştirme aşamasında.",
    phase3Note:
      "Ana çipimiz Basaltium, Aşama 01 quantizer/compiler ve Aşama 02 FPGA kilometre taşları tamamlandığında yayına alınacak.",
    explorePhase1: "Aşama 01'i İncele: Quantizer & Compiler",
    backOverview: "Ana Sayfaya Dön",
  },
  home: {
    eyebrow: "Nodus Labs / 3 Aşamalı Yol Haritası",
    heroTitle: "1.58-bit açık kaynak ternary derleyicilerden özel uç yapay zeka silikonuna.",
    heroDescription:
      "Uç yapay zekayı üç disiplinli aşamada sıfırdan inşa ediyoruz: İlk adımda, önceden eğitilmiş FP16/FP32 modelleri yeniden eğitim gerektirmeden 1.58-bit ternary ({-1, 0, +1}) uzayına rehabilite edip sıfır bağımlılıklı freestanding C99 ile mikrodenetleyicilerde çalıştıran açık kaynak Model Quantizer ve Nodus Compiler üzerinde çalışıyoruz.",
    heroPrimaryCta: "Aşama 01'i İncele: Compiler",
    heroGithubCta: "GitHub · Apache 2.0",
    heroSecondaryCta: "3 Aşamalı Planı Gör",
    heroJoinCta: "Ekibe katıl",
    statusRibbonLabel: "Güncel Odak",
    statusRibbonValue: "Aşama 01 — GitHub'da Açık Kaynak (Apache 2.0)",
    metrics: [
      {
        value: "Aşama 01",
        label: "Şu An Aktif",
        detail: "Apache 2.0 açık kaynak Model Quantizer & Nodus Compiler.",
      },
      {
        value: "1.58-Bit",
        label: "Ternary PTQ Çekirdeği",
        detail: "Blok FWHT + Lloyd-Max + Hessian-GPTQ ile eğitimsiz rehabilitasyon.",
      },
      {
        value: "C99 MCU",
        label: "Sıfır-Libc Çalışma Zamanı",
        detail: "Malloc ve çarpma içermeyen bağımsız freestanding C99 motoru.",
      },
      {
        value: "3 Aşama",
        label: "Yazılımdan Silikona",
        detail: "Önce açık derleyici, sonra FPGA demoları, ardından Basaltium.",
      },
    ],
    roadmapEyebrow: "Üç Aşamalı Uygulama Planı",
    roadmapTitle: "Algoritmalardan özel çipe uzanan tutarlı bir yol.",
    roadmapSubtitle:
      "Her aşama bir sonrakinin temelini kanıtlar. Ekibimiz şu anda yoğun biçimde Aşama 01 üzerinde çalışıyor; Aşama 02 ve Aşama 03 hazır olana kadar kilitli tutuluyor.",
    phases: [
      {
        code: "AŞAMA 01",
        status: "Yayında · Apache 2.0 Açık Kaynak",
        isActive: true,
        title: "Model Quantizer & Nodus Compiler",
        summary:
          "Önceden eğitilmiş FP16/FP32 modelleri blok-diyagonal FWHT ve Hessian-GPTQ ile yeniden eğitim gerektirmeden 1.58-bit ternary ({-1, 0, +1}) uzayına rehabilite eden; 2-bit paketli .nodus ikilisi (~16× FP32 sıkıştırma) ve sıfır bağımlılıklı freestanding C99 MCU çalışma zamanı üreten açık kaynak derleyici.",
        highlights: [
          "Blok-diyagonal FWHT + Lloyd-Max + Cholesky-Schur 1.58-bit GPTQ (eğitimsiz PTQ)",
          "Sıfır libc, malloc-free ve çarpma içermeyen (int32 + / -) freestanding C99 motoru",
          "Apache 2.0 lisansıyla GitHub'da açık kaynak ve 9 sayfalık akademik araştırma raporuyla yayında",
        ],
        cta: "Aşama 01'i İncele",
        href: "/compiler",
      },
      {
        code: "AŞAMA 02",
        status: "Yakında",
        isActive: false,
        title: "FPGA Demoları",
        summary:
          "Basaltium'a giden yolda geliştirdiğimiz yöntemlerle FPGA kartlarını programlayıp gerçek donanım doğrulamalarını sunacağımız ara aşama.",
        highlights: [
          "FPGA kart programlama ve donanım doğrulaması",
          "Nodus Compiler ile fiziksel mantık devreleri arasında köprü",
          "Aşama 01 temelleri tamamlanırken kilitli önizleme",
        ],
        cta: "Aşama 02 Önizleme",
        href: "/fpga",
      },
      {
        code: "AŞAMA 03",
        status: "Yakında",
        isActive: false,
        title: "Basaltium Silikon",
        summary:
          "Aşama 01 ve Aşama 02'de kanıtlanan kuantizasyon, derleyici ve FPGA mimarisi üzerine inşa edilen ana uç yapay zeka çipimiz.",
        highlights: [
          "Özel donanıma gömülü Edge AI silikon yol haritası",
          "Nodus Compiler ve FPGA hattıyla ortak tasarım",
          "Şu anda Coming Soon kapsamında kilitli",
        ],
        cta: "Aşama 03 Önizleme",
        href: "/basaltium",
      },
    ],
    visionEyebrow: "Neden Aşama 01 ile Başlıyoruz?",
    visionTitle: "Özel silikondan önce aşırı model sıkıştırmayı çözüyoruz.",
    visionSubtitle:
      "Küçük mikrodenetleyicilerde anlamlı dil modelleri çalıştırmak, kuantizasyonu en baştan düşünmeyi gerektirir. Nodus Quantizer & Compiler'da kanıtladığımız her yöntem, gelecekteki FPGA ve silikon çalışmalarımızın matematiksel omurgası olacak.",
    visionPillars: [
      {
        index: "01",
        tag: "FWHT Aykırı Değer",
        title: "Blok-Diyagonal FWHT Aykırı Değer Yayılımı",
        description:
          "Transformer aktivasyonlarındaki sistematik aykırı değerler klasik 2-bit altı kuantalamayı çökertir. O(n log b) Sylvester FWHT dönüşümü basıklığı κ: 197.40 → 2.97 düzeyine indirip +2.56 efektif INT8 bit kazandırır.",
      },
      {
        index: "02",
        tag: "1.58-Bit PTQ",
        title: "Yeniden Eğitim Gerektirmeyen Ternary Rehabilitasyon",
        description:
          "Lloyd-Max optimal eşiği, Cholesky-Schur Hessian-GPTQ ve kapalı-form γ* ince ayarı şiddetli 75× aykırı değerlerde 0.9781 kosinüs benzerliği (+13.86 dB SNR kazancı) sağlar.",
      },
      {
        index: "03",
        tag: "Freestanding C99",
        title: "Çarpma-İçermeyen, Sıfır-Libc MCU Çalışma Zamanı",
        description:
          "INT8 MAC kullanan C++17 çalışma zamanları yerine yalnızca <stdint.h> ve <stddef.h> kullanan saf C99 kodu ve 2-bit paketli .nodus ikilisi (~16× FP32) ile statik NodusArena SRAM üzerinde çalışır.",
      },
      {
        index: "04",
        tag: "Açık Kaynak",
        title: "Bit-Doğru ve Apache 2.0 ile GitHub'da Açık",
        description:
          "Derlenmiş freestanding C99 motoru Python simülatörüyle 0.0 maksimum farkla (%100 IEEE-754) örtüşür; kaynak kod ve 9 sayfalık akademik rapor herkese açıktır.",
      },
    ],
    bridgeEyebrow: "Açık Araştırma & İş Birliği",
    bridgeTitle: "1.58-bit PTQ, FWHT/GPTQ veya freestanding C99 gömülü yapay zeka ile mi ilgileniyorsunuz?",
    bridgeDescription:
      "Nodus Compiler şimdi Apache 2.0 lisansıyla GitHub'da ve tam akademik araştırma raporuyla yayında. Repoyu inceleyin, PDF raporu okuyun ya da ekibimizle iş birliği yapın.",
    bridgePrimaryCta: "Quantizer & Compiler'ı İncele",
    bridgeSecondaryCta: "Katıl veya İş Birliği Yap",
  },
  compiler: {
    breadcrumbCurrent: "Aşama 01 · Quantizer & Compiler",
    eyebrow: "Aşama 01 / Açık Kaynak Girişimi",
    statusPill: "GitHub'da Açık Kaynak · Apache 2.0",
    title: "Model Quantizer & Nodus Compiler.",
    subtitle:
      "QAT ile eğitilmemiş FP16/FP32 doğrusal katmanlarını yeniden eğitim gerektirmeden blok-diyagonal FWHT ve Hessian-GPTQ ile 1.58-bit ternary ({-1, 0, +1}) uzayına rehabilite eden; 2-bit paketli .nodus ikilisine ve sıfır bağımlılıklı, malloc ve çarpma içermeyen freestanding C99 koduna derleyen Apache 2.0 açık kaynak derleyici.",
    githubCta: "GitHub'da İncele",
    paperCta: "Araştırma Raporu (PDF)",
    paperShortLabel: "nodus_documentary.pdf · 9 Sayfalık Ar-Ge Raporu",
    primaryCta: "Aşama 01'e Katkı Sağla",
    secondaryCta: "Ekiple İletişime Geç",
    specsStrip: [
      { label: "Kuantalama", value: "1.58-Bit Ternary PTQ" },
      { label: "Çalışma Zamanı", value: "Freestanding C99 (Libc Yok)" },
      { label: "Flash Sıkıştırma", value: "~16× FP32 (.nodus v1)" },
      { label: "Lisans Modeli", value: "Apache 2.0 (GitHub)" },
    ],
    pipelineEyebrow: "Doğrulanmış Mimari",
    pipelineTitle: "Uçtan uca 1.58-bit PTQ rehabilitasyon ve C99 derleme hattı.",
    pipelineSubtitle:
      "Aşağıdaki her aşama teoremlerle ispatlanmış, kaynak kod bazında satır satır denetlenmiş ve Python simülatörüyle 0.0 maksimum IEEE-754 farkla doğrulanmıştır.",
    pipelineBadge: "W1.58A8 · SIFIR-LIBC C99 · APACHE 2.0",
    pipelineStages: [
      {
        step: "01",
        title: ".safetensors & .onnx",
        detail: "Saf Python ön-uç (FP32/FP16/BF16), ModelIR ve statik SRAM bütçe planlaması",
      },
      {
        step: "02",
        title: "Blok-Diyagonal FWHT",
        detail: "O(n log b) Sylvester Hadamard rotasyonu ile aykırı değer yayılımı (κ: 197.40 → 2.97)",
      },
      {
        step: "03",
        title: "Lloyd-Max + GPTQ",
        detail: "Optimal ternary eşik (1.224σ), Cholesky-Schur Hessian-GPTQ ve kapalı-form γ*",
      },
      {
        step: "04",
        title: ".nodus 2-Bit Paket",
        detail: "32B hizalı .nodus v1 ikilisi (~16× FP32 sıkıştırma) ve statik NodusArena",
      },
      {
        step: "05",
        title: "Freestanding C99",
        detail: "Sıfır libc, malloc-free ve çarpma içermeyen int32 (+ / -) MCU çıkarım motoru",
      },
    ],
    benchmarksEyebrow: "Araştırma Raporu & Ampirik Ablasyon",
    benchmarksTitle: "Kaynak kod denetimi ve 10 bağımsız tohumlu ablasyon sonuçları.",
    benchmarksSubtitle:
      "Gerçek Nodus Compiler hattı ve derlenmiş freestanding C99 ikilisi üzerinde dinamik INT8 aktivasyonlarla ölçülmüştür (ESP32, STM32, RP2040, ARM Cortex-M, RISC-V). Teoremler, ispatlar ve ablasyon grafikleri için 9 sayfalık PDF raporu yeni sekmede açın.",
    benchmarks: [
      {
        metric: "0.9781",
        label: "Kosinüs @ 75× Outlier",
        detail: "14.22 ± 0.82 dB SNR (düz 1.58b RTN 0.6590'a karşı +13.86 dB); test boşluğu 0.00017.",
      },
      {
        metric: "15.99×",
        label: "FP32 Flash Sıkıştırma",
        detail: "2-bit paketli, 32B hizalı .nodus v1 ikilisi (40M–358M ağlarda 16.00×; FP16'ya ~8×).",
      },
      {
        metric: "0.0",
        label: "Maks. |C99 − Python|",
        detail: "4 farklı geometride %100 IEEE-754 bit eşleşmesi; -ffreestanding ile 0 derleyici uyarısı.",
      },
      {
        metric: "0 Çarpma",
        label: "MatMul Çarpmasız",
        detail: "Yalnızca int32_t toplama/çıkarma iç döngüsü; d_in ≤ 16.909.320 taşma sınırı ispatlı.",
      },
    ],
    pillarsEyebrow: "Temel Mühendislik Dayanakları",
    pillarsTitle: "Nodus Compiler'ı farklı kılan yaklaşım.",
    pillarsSubtitle:
      "Teoremlerle kanıtlanmış, sıfır bağımlılıklı bir derleyici yığını: mevcut FP16/FP32 modelleri yeniden eğitim gerektirmeden gerçek mikrodenetleyici Flash/SRAM bütçelerine indirir.",
    pillars: [
      {
        index: "01",
        tag: "Eğitimsiz PTQ",
        title: "Sıfırdan QAT Gerektirmeyen 1.58-Bit Rehabilitasyon",
        description:
          "BitNet b1.58 milyarlarca token ile sıfırdan QAT eğitimi gerektirirken Nodus, mevcut FP16/FP32 katmanlarını blok-diyagonal FWHT + Lloyd-Max + Hessian-GPTQ ile doğrudan 1.58-bit ternary uzayına taşır.",
      },
      {
        index: "02",
        tag: "Aykırı Değer Direnci",
        title: "FWHT Gausslaştırma ve Cholesky-Schur GPTQ",
        description:
          "Blok-diyagonal Sylvester FWHT, 75×/55× aktivasyon ve 18× ağırlık aykırı değerlerini bastırır (κ: 197.40 → 2.97), +2.56 efektif INT8 bit kazandırır ve Hessian-GPTQ telafisini kararlı kılar.",
      },
      {
        index: "03",
        tag: "Sıfır-Libc C99",
        title: "Freestanding C99 ve Çarpma-İçermeyen Çıkarım",
        description:
          "Yalnızca <stdint.h> ve <stddef.h> kullanır; libc, C++17 çalışma zamanı ve malloc yoktur. Statik NodusArena SRAM içinde donanım çarpması olmadan int32_t (+ / -) akümülasyonu yürütür.",
      },
      {
        index: "04",
        tag: "Bit-Doğru & Açık",
        title: "%100 IEEE-754 Doğrulanmış Apache 2.0 Mimari",
        description:
          "Derlenmiş C99 motoru Python simülatörüyle 0.0 maksimum farkla örtüşür ve -std=c99 -Wall -Wextra -Werror -pedantic -ffreestanding bayraklarıyla 0 uyarı ile derlenir.",
      },
    ],
    openSourceEyebrow: "Açık Kaynak Deposu & Teknik Rapor",
    openSourceTitle: "GitHub'da açık kaynak ve tam akademik dokümantasyon.",
    openSourceBody:
      "Nodus Compiler kaynak kodu Apache 2.0 lisansıyla GitHub'da herkese açık; matematiksel teoremleri (Teorem 1–4), kaynak kod doğrulama denetimini ve 10 bağımsız tohumlu ablasyon sonuçlarını içeren 9 sayfalık akademik raporumuzla birlikte sunuluyor.",
    openSourcePoints: [
      "github.com/gok24code/nodus_compiler adresinde herkese açık Apache 2.0 GitHub reposu",
      "Teoremler, kaynak kod denetimi ve ablasyon grafiklerini içeren 9 sayfalık PDF rapor (nodus_documentary.pdf)",
      "Tam autoregressive C99 Transformer çekirdeği ve gerçek dil modeli perplexity testleri için katkıya açık",
    ],
    openSourceStatusLabel: "GitHub Reposu · Apache 2.0",
    openSourceStatusValue: "Kaynak kod ve Ar-Ge raporu yayında",
    openSourceNote:
      "GitHub reposunu inceleyin, 9 sayfalık akademik araştırma raporunu yeni sekmede açın veya 1.58-bit PTQ ve freestanding C99 çekirdekleri için ekibimizle iletişime geçin.",
    openSourceJoinCta: "Katkıcı Olarak Başvur",
    openSourceContactCta: "İletişime Geç",
    nextPhasesTitle: "Aşama 01'den sonraki adımlar",
    nextPhase2Label: "Aşama 02 · FPGA Demoları",
    nextPhase3Label: "Aşama 03 · Basaltium Silikon",
  },
  fpga: {
    eyebrow: "Aşama 02 / Donanım Prototipleme",
    title: "Basaltium yolunda FPGA demoları.",
    subtitle:
      "Nodus Labs'in 1.58-bit ternary derleyici ve çarpma-içermeyen veri yolu mimarisinin programlanabilir FPGA kartları üzerindeki gerçek donanım doğrulamaları.",
    cards: [
      {
        tag: "DEMO 01",
        title: "FPGA Üzerinde 1.58-Bit Ternary Çıkarım",
        metric: "RTL · Bitstream",
        detail: "Çarpma-içermeyen ternary veri yollarının FPGA geliştirme kartlarında doğrulanması.",
      },
      {
        tag: "DEMO 02",
        title: "Nodus Compiler'dan Bitstream'e",
        metric: "IR → FPGA",
        detail: "Derlenen model grafiğinin doğrudan programlanabilir donanıma aktarımı.",
      },
      {
        tag: "DEMO 03",
        title: "Güç & Gecikme Ölçümleri",
        metric: "Gerçek Kart Testi",
        detail: "Yazılım modellerinden özel silikona geçişi kanıtlayan laboratuvar ölçümleri.",
      },
    ],
  },
  partner: {
    eyebrow: "İletişim",
    title: "Mühendislik ekibimizle doğrudan görüşün.",
    description:
      "Açık kaynak Model Quantizer & Nodus Compiler çalışmalarımızı takip ediyorsanız, araştırma iş birliği düşünüyorsanız veya 3 aşamalı donanım yol haritamız hakkında konuşmak istiyorsanız mesajınız doğrudan kurucularımıza ulaşır.",
    rows: [
      { label: "Güncel odak", value: "Aşama 01 · Quantizer & Compiler" },
      { label: "Sonraki aşamalar", value: "Aşama 02 FPGA → Aşama 03 Basaltium" },
      { label: "Ortalama dönüş", value: "24 saat içinde" },
      { label: "Gizlilik", value: "Karşılıklı NDA hazır" },
    ],
    exploreCompilerText: "Şu anda ne geliştirdiğimizi incelemek ister misiniz?",
    exploreCompilerLink: "Aşama 01: Quantizer & Compiler →",
    wantBuildText: "Ekibimizle birlikte araştırma veya geliştirme yapmak ister misiniz?",
    wantBuildLink: "Katıl veya iş birliği yap →",
    formTitle: "Mesaj gönder",
    nameLabel: "Ad Soyad",
    orgLabel: "Kurum / Topluluk",
    emailLabel: "E-posta",
    phoneLabel: "Telefon / WhatsApp",
    optionalTag: "(isteğe bağlı)",
    fastResponseTag: "Hızlı dönüş",
    phoneHint: "Daha hızlı doğrudan geri dönüş için WhatsApp numaranızı ekleyebilirsiniz.",
    topicLabel: "Konu",
    tracks: [
      {
        id: "BSL-01 Early Access",
        label: "Aşama 01 & Araştırma",
        desc: "Quantizer, compiler, 1.58-bit PTQ ve freestanding C99",
      },
      {
        id: "Investment & Strategic",
        label: "Yatırım & Stratejik",
        desc: "Yatırımcılar ve stratejik ekosistem ortaklıkları",
      },
      {
        id: "Custom Hardware & PCB",
        label: "Gömülü & Yol Haritası",
        desc: "MCU dağıtımı, gelecek FPGA ve donanım çalışmaları",
      },
    ],
    messageLabel: "Proje veya mesaj detayları",
    messagePlaceholder:
      "Araştırma ilginizi, iş birliği fikrinizi veya 3 aşamalı yol haritamızla ilgili sorularınızı paylaşın...",
    footerNote: "Mesajınız doğrudan Nodus Labs kurucu ve mühendislik ekibine iletilir.",
    submitButton: "Mesaj gönder",
    submittingButton: "Gönderiliyor...",
    receiptTitle: "Mesajınız alındı",
    receiptContact: "İletişim",
    receiptTopic: "Konu",
    receiptStatus: "Durum",
    receiptStatusValue: "Mühendislik incelemesine alındı",
    receiptMessage: "Mesaj",
    receiptFooter: "24 saat içinde doğrudan dönüş yapacağız.",
    sendAnother: "Yeni mesaj gönder",
    validation: {
      name: "Lütfen adınızı girin (en az 2 karakter).",
      org: "Lütfen şirket, laboratuvar veya topluluk adını girin.",
      email: "Lütfen geçerli bir e-posta adresi girin.",
      phone: "Lütfen ülke koduyla geçerli bir telefon veya WhatsApp numarası girin.",
      message: "Lütfen kısaca projenizden veya talebinizden bahsedin (en az 12 karakter).",
      network: "Gönderim sırasında ağ hatası oluştu. Lütfen tekrar deneyin.",
      generic: "Mesajınız şu anda gönderilemedi. Lütfen tekrar deneyin.",
    },
  },
  join: {
    breadcrumbCurrent: "Katıl & İş Birliği",
    eyebrow: "Nodus Labs / Kariyer & İş Birliği",
    title: "1.58-bit derleyicilerden özel silikona birlikte inşa edin.",
    description:
      "Şu anda Aşama 01 kapsamında mikrodenetleyiciler için açık kaynak 1.58-bit ternary Model Quantizer & Nodus Compiler aracımızı geliştiriyoruz; sırada FPGA demoları ve Basaltium var. Zor problemleri ilk ilkelerden çözmeyi seviyorsanız sizinle tanışmak isteriz.",
    primaryCta: "Başvur veya iş birliği yap",
    secondaryCta: "Aşama 01'i incele",
    principles: [
      {
        title: "Doğrudan sahiplik",
        detail:
          "Her kişinin teoriden çalışan çıktıya kadar gerçek kuantizasyon yöntemlerini, derleyici katmanlarını veya donanım bloklarını sahiplendiği küçük bir ekip.",
      },
      {
        title: "Uçtan uca derinlik",
        detail:
          "1.58-bit ternary PTQ teorisi, FWHT/Hessian-GPTQ derleme katmanları, freestanding C99 MCU çalışma zamanları ve gelecekteki FPGA/silikon aşamalarında birlikte çalışın.",
      },
      {
        title: "Üreticilere açık",
        detail:
          "İster çekirdek ekip rolü ister Aşama 01 odaklı araştırma iş birliği arıyor olun, her teknik notu doğrudan okuyoruz.",
      },
    ],
    tracksEyebrow: "Açık Alanlar",
    tracksTitle: "Roller ve araştırma iş birlikleri.",
    tracksSubtitle:
      "Formu otomatik doldurmak için aşağıdan bir alan seçin ya da birden fazla katmanda çalışıyorsanız açık başvuru gönderin.",
    selectedBtn: "Seçildi ↓",
    applyBtn: "Başvur →",
    formEyebrow: "Başvur veya İş Birliği Yap",
    formTitle: "Neler ürettiğinizi gösterin.",
    formDescription:
      "Süslü özgeçmişlerden çok ürettiğiniz gerçek kod, makale, kuantizasyon deneyi, derleyici veya donanım çalışmalarıyla ilgileniyoruz.",
    formCardTitle: "Başvuru gönder",
    reviewRows: [
      { label: "Değerlendirme", value: "Doğrudan kurucu incelemesi" },
      { label: "Çalışma modeli", value: "Uzaktan / Hibrit lab" },
      { label: "Dönüş süresi", value: "48 saat içinde" },
    ],
    fullName: "Ad Soyad",
    roleTrack: "Rol / Alan",
    collabQuestion: "Nasıl birlikte çalışmak istersiniz?",
    email: "E-posta",
    phone: "Telefon / WhatsApp",
    profile: "GitHub, LinkedIn veya portföy",
    noteLabel: "Neler ürettiniz veya nasıl katkı sağlamak istersiniz?",
    notePlaceholder:
      "Somut bir çalışmanızı paylaşın (kuantizasyon araştırması, compiler, freestanding C99/MCU, FPGA/RTL veya ML makalesi)...",
    footerNote: "Doğrudan Nodus Labs kurucuları tarafından okunur. Otomatik eleme yoktur.",
    sendBtn: "Başvuruyu gönder",
    sendingBtn: "Gönderiliyor...",
    receiptTitle: "Başvurunuz alındı",
    receiptFooter: "Ulaştığınız için teşekkürler. Doğrudan dönüş yapacağız.",
    submitAnother: "Yeni not gönder",
  },
  contributors: {
    breadcrumbCurrent: "Katkıcı Ağı",
    eyebrow: "Nodus Labs / Küresel Ağ",
    title: "Küresel katkıcılar ve çekirdek ekip.",
    description:
      "3 aşamalı açık kaynak kuantizasyon, FPGA ve uç yapay zeka silikon yol haritamızı dünya genelinde ilerleten doğrulanmış kurumlar ve çekirdek Nodus Labs ekibi.",
    totalNetwork: "Toplam Ağ",
    participants: "Katılımcılar",
    coreTeam: "Çekirdek Ekip",
    footprint: "Kapsam",
    citiesLabel: "şehir",
    countriesLabel: "ülke",
    joinNetworkCta: "Nodus ağına katıl",
    allNetwork: "Tüm Ağ",
    searchPlaceholder: "İsim, takma ad, rol veya şehir ara...",
    focusedHub: "Seçili Merkez",
    regionalDensity: "Bölgesel Yoğunluk",
    activeCityHubs: "Aktif Şehir Merkezleri",
    allCities: "Tüm şehirler",
    verifiedDirectory: "Doğrulanmış Dizin",
    globalRoster: "Küresel Liste",
    resetFilters: "Filtreleri sıfırla",
    emptyTitle: "Henüz yayınlanmış katkıcı bulunmuyor.",
    emptySub:
      "Doğrulanmış kurumlar ve Nodus Labs çekirdek ekip merkezleri burada canlı olarak listelenecek.",
    noMatchTitle: "Filtrenizle eşleşen katkıcı bulunamadı.",
    noMatchSub: "Arama kelimesini temizleyin veya Tüm Ağ sekmesine dönün.",
    locate: "Konumu Gör →",
    mapHint:
      "Ülkelerdeki şehirlere yakınlaşmak ve merkezleri detaylı incelemek için Global Görünüm ile Detaylı Görünüm arasında geçiş yapın.",
    globalView: "Global Görünüm",
    detailedView: "Detaylı Görünüm",
    zoomToCity: "Yakınlaş",
  },
  footer: {
    tagline:
      "Üç aşamalı uç yapay zeka mühendisliği: açık kaynak 1.58-bit ternary derleyici, FPGA donanım demoları ve gelecekteki Basaltium silikonu.",
    rights: "Nodus Labs. Tüm hakları saklıdır.",
    roadmapBadge: "Aşama 01 Aktif · Aşama 02 & 03 Yakında",
  },
  academicSupport: {
    badge: "Akademik Destek",
    shortInstitution: "ISUBÜ · Teknoloji Fak. Bilgisayar Müh.",
    statement:
      "Bu Proje, Isparta Uygulamalı Bilimler Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü Tarafından akademik olarak desteklenmektedir.",
  },
};
