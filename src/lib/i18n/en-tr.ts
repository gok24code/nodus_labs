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
    heroTitle: "From 1-bit open-source LLM compilers to dedicated edge silicon.",
    heroDescription:
      "We are building edge AI from the ground up in three disciplined stages—starting today with an open-source Model Quantizer and Nodus Compiler engineered to run TensorFlow Lite LLMs on microcontrollers down to 1-bit without losing quality.",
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
        value: "1-Bit",
        label: "Quality-Preserving Target",
        detail: "Custom Nodus downscaling built to protect LLM fidelity.",
      },
      {
        value: "TFLite",
        label: "MCU-Ready Output",
        detail: "Targeting TensorFlow Lite execution on microcontrollers.",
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
          "An open-source, community-extensible tool that compresses LLMs into TensorFlow Lite compatible artifacts using our own downscaling methods—preserving output quality even at 1-bit to run on microcontrollers.",
        highlights: [
          "Proprietary Nodus downscaling & 1-bit quantization research",
          "TensorFlow Lite compatible pipeline targeting microcontrollers",
          "Published open-source on GitHub under the Apache 2.0 license",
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
        tag: "Downscaling",
        title: "Original Nodus Downscaling Methods",
        description:
          "Rather than relying purely on off-the-shelf post-training quantization, we are developing custom downscaling formulations designed specifically for ultra-compact language models.",
      },
      {
        index: "02",
        tag: "1-Bit Fidelity",
        title: "Quality Retention Down to 1-Bit",
        description:
          "Aggressive bit-width reduction typically collapses reasoning and coherence. Our theoretical work focuses on preserving model quality even under 1-bit representations.",
      },
      {
        index: "03",
        tag: "MCU Deployment",
        title: "TensorFlow Lite for Microcontrollers",
        description:
          "Models are shaped to export cleanly into TensorFlow Lite compatible representations so developers can target real microcontroller hardware without proprietary lock-in.",
      },
      {
        index: "04",
        tag: "Open Source",
        title: "Open & Extensible on GitHub (Apache 2.0)",
        description:
          "Shared openly on GitHub under the Apache 2.0 license so embedded and ML builders can inspect the codebase, run experiments, and extend it directly.",
      },
    ],
    bridgeEyebrow: "Open Research & Collaboration",
    bridgeTitle: "Interested in 1-bit quantization, TFLite, or embedded LLMs?",
    bridgeDescription:
      "Nodus Compiler is now live on GitHub under Apache 2.0. Inspect the repository, explore the Phase 01 architecture, or reach out to collaborate as a researcher or engineer.",
    bridgePrimaryCta: "Explore Quantizer & Compiler",
    bridgeSecondaryCta: "Join or Collaborate",
  },
  compiler: {
    breadcrumbCurrent: "Phase 01 · Quantizer & Compiler",
    eyebrow: "Phase 01 / Open-Source Initiative",
    statusPill: "Open-Source on GitHub · Apache 2.0",
    title: "Model Quantizer & Nodus Compiler.",
    subtitle:
      "An open-source toolkit licensed under Apache 2.0 designed to downscale and quantize LLMs into TensorFlow Lite compatible formats—using Nodus Labs' own downscaling methods to preserve quality down to 1-bit and bring language models to microcontrollers.",
    githubCta: "View on GitHub",
    primaryCta: "Collaborate on Phase 01",
    secondaryCta: "Contact the team",
    specsStrip: [
      { label: "Target Precision", value: "Down to 1-Bit" },
      { label: "Runtime Format", value: "TensorFlow Lite" },
      { label: "Target Hardware", value: "Microcontrollers" },
      { label: "License Model", value: "Apache 2.0 (GitHub)" },
    ],
    pipelineEyebrow: "Architecture",
    pipelineTitle: "How the Nodus downscaling pipeline is designed.",
    pipelineSubtitle:
      "Explore the open-source Nodus Compiler repository on GitHub as we continue refining the mathematical, quantization, and lowering passes across every stage.",
    pipelineBadge: "OPEN-SOURCE PIPELINE · APACHE 2.0",
    pipelineStages: [
      {
        step: "01",
        title: "Base LLM Graph",
        detail: "Pre-trained language model intake & layer sensitivity analysis",
      },
      {
        step: "02",
        title: "Nodus Downscaling",
        detail: "Custom structural & weight downscaling methods developed in-house",
      },
      {
        step: "03",
        title: "1-Bit Quantizer",
        detail: "Quality-preserving ultra-low-bit compression without collapse",
      },
      {
        step: "04",
        title: "TFLite Export",
        detail: "TensorFlow Lite compatible graph lowering for constrained memory",
      },
      {
        step: "05",
        title: "MCU Runtime",
        detail: "Deterministic LLM execution targeting embedded microcontrollers",
      },
    ],
    pillarsEyebrow: "Core Design Goals",
    pillarsTitle: "What makes this toolkit different.",
    pillarsSubtitle:
      "Built as an open, extensible foundation—not a closed black box—with a single clear target: meaningful LLM inference on microcontroller-class hardware.",
    pillars: [
      {
        index: "01",
        tag: "Quality at 1-Bit",
        title: "1-Bit Compression Without Losing Quality",
        description:
          "Standard aggressive quantization degrades language coherence sharply below 4 bits. Our core research centers on keeping model capability intact all the way down to 1-bit precision.",
      },
      {
        index: "02",
        tag: "Custom Methodology",
        title: "Proprietary Nodus Downscaling Techniques",
        description:
          "We are formulating our own downscaling approach that pairs weight representation, scaling factors, and operator friendliness specifically for ultra-small edge targets.",
      },
      {
        index: "03",
        tag: "TensorFlow Lite",
        title: "Built for TensorFlow Lite & Microcontrollers",
        description:
          "Compatibility with TensorFlow Lite lets embedded developers bridge directly into microcontroller ecosystems instead of waiting for custom silicon to start experimenting.",
      },
      {
        index: "04",
        tag: "Apache 2.0",
        title: "Open-Source & Extensible on GitHub",
        description:
          "Published openly on GitHub under the Apache 2.0 license so developers and researchers can inspect every pass, build custom passes, and contribute improvements directly.",
      },
    ],
    openSourceEyebrow: "Open-Source Repository",
    openSourceTitle: "Now open-source on GitHub under Apache 2.0.",
    openSourceBody:
      "The Nodus Compiler repository is now publicly available on GitHub under the Apache 2.0 license. Clone the codebase, inspect our quantization and compilation work, open issues, or submit pull requests as we iterate toward microcontroller-ready releases.",
    openSourcePoints: [
      "Public GitHub repository live at github.com/gok24code/nodus_compiler",
      "Permissive Apache 2.0 license for research, embedded projects, and commercial use",
      "Open to external contributors, benchmarks, issues, and custom compiler passes",
    ],
    openSourceStatusLabel: "GitHub Repository · Apache 2.0",
    openSourceStatusValue: "Publicly available on GitHub",
    openSourceNote:
      "Star the repo, inspect the source code, or reach out directly if you want to collaborate on 1-bit quantization and compiler engineering.",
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
      "Translating Nodus Labs' compilation and ultra-low-bit quantization methods onto programmable FPGA hardware boards.",
    cards: [
      {
        tag: "DEMO 01",
        title: "1-Bit Systolic Inference on FPGA",
        metric: "RTL · Bitstream",
        detail: "Hardware verification of custom quantized datapaths on evaluation FPGA boards.",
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
        desc: "Quantizer, compiler, 1-bit LLM & TFLite collaboration",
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
    title: "Build from 1-bit compilers to custom silicon.",
    description:
      "We are a focused engineering team currently building Phase 01—our open-source Model Quantizer & Nodus Compiler for microcontrollers—on the road to FPGA demos and Basaltium silicon. If you enjoy hard problems from first principles, we would like to hear from you.",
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
          "Work across 1-bit LLM theory, TensorFlow Lite lowering, embedded MCU runtimes, and our future FPGA and silicon stages.",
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
      "Share a concrete project (quantization research, compiler pass, TFLite/MCU work, FPGA/RTL, or ML paper)...",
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
      "Three-phase edge AI engineering: open-source 1-bit LLM compiler, FPGA hardware demos, and future Basaltium silicon.",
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
    heroTitle: "1-bit açık kaynak LLM derleyicilerinden özel uç yapay zeka silikonuna.",
    heroDescription:
      "Uç yapay zekayı üç disiplinli aşamada sıfırdan inşa ediyoruz: İlk adımda, LLM modellerini TensorFlow Lite uyumlu biçimde 1 bitte bile kalite kaybetmeden küçülterek mikrodenetleyicilerde çalıştırmayı hedefleyen açık kaynak Model Quantizer ve Nodus Compiler aracı üzerinde çalışıyoruz.",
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
        value: "1-Bit",
        label: "Kalite Koruyan Hedef",
        detail: "LLM kalitesini koruyan özgün Nodus downscale yöntemleri.",
      },
      {
        value: "TFLite",
        label: "MCU Uyumlu Çıktı",
        detail: "Mikrodenetleyiciler üzerinde TensorFlow Lite hedefi.",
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
          "LLM modellerini kendimize özgü downscale yöntemleriyle TensorFlow Lite uyumlu biçimde küçülten, 1 bitte dahi kalite kaybını önlemeyi hedefleyen ve mikrodenetleyicilerde LLM çalıştırmaya odaklanan açık kaynak araç.",
        highlights: [
          "Özgün Nodus downscale & 1-bit kuantizasyon araştırması",
          "Mikrodenetleyicileri hedefleyen TensorFlow Lite uyumlu yapı",
          "Apache 2.0 lisansıyla GitHub'da açık kaynak olarak yayında",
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
        tag: "Downscale",
        title: "Kendimize Özgü Downscale Yöntemleri",
        description:
          "Standart hazır sıkıştırma yaklaşımlarıyla yetinmeden, ultra kompakt dil modelleri için özgün downscale formülasyonları geliştiriyoruz.",
      },
      {
        index: "02",
        tag: "1-Bit Kalite",
        title: "1 Bitte Bile Kaliteyi Koruma Hedefi",
        description:
          "Aşırı bit düşürme genellikle model tutarlılığını bozar. Teorik çalışmalarımız, 1-bit seviyesinde dahi dil kalitesini korumaya odaklanıyor.",
      },
      {
        index: "03",
        tag: "MCU Çalıştırma",
        title: "Mikrodenetleyiciler İçin TensorFlow Lite",
        description:
          "Modellerin TensorFlow Lite uyumlu biçime dönüştürülmesiyle geliştiricilerin doğrudan mikrodenetleyiciler üzerinde LLM çalıştırabilmesini hedefliyoruz.",
      },
      {
        index: "04",
        tag: "Açık Kaynak",
        title: "Apache 2.0 ile GitHub'da Geliştirilmeye Açık",
        description:
          "Nodus Compiler, Apache 2.0 lisansıyla GitHub'da açık kaynak olarak paylaşıldı; geliştiriciler ve araştırmacılar kodu inceleyip doğrudan katkı sunabiliyor.",
      },
    ],
    bridgeEyebrow: "Açık Araştırma & İş Birliği",
    bridgeTitle: "1-bit kuantizasyon, TFLite veya gömülü LLM ile mi ilgileniyorsunuz?",
    bridgeDescription:
      "Nodus Compiler şimdi Apache 2.0 lisansıyla GitHub'da yayında. Repoyu inceleyin, Aşama 01 mimarisine göz atın ya da araştırmacı/mühendis olarak bizimle iş birliği yapın.",
    bridgePrimaryCta: "Quantizer & Compiler'ı İncele",
    bridgeSecondaryCta: "Katıl veya İş Birliği Yap",
  },
  compiler: {
    breadcrumbCurrent: "Aşama 01 · Quantizer & Compiler",
    eyebrow: "Aşama 01 / Açık Kaynak Girişimi",
    statusPill: "GitHub'da Açık Kaynak · Apache 2.0",
    title: "Model Quantizer & Nodus Compiler.",
    subtitle:
      "LLM modellerini kendimize özgü downscale yöntemleriyle TensorFlow Lite uyumlu şekilde küçültüp 1 bitte bile kalitesini koruyarak mikrodenetleyicilerde çalıştırmayı hedefleyen, Apache 2.0 lisanslı açık kaynak aracımız.",
    githubCta: "GitHub'da İncele",
    primaryCta: "Aşama 01'e Katkı Sağla",
    secondaryCta: "Ekiple İletişime Geç",
    specsStrip: [
      { label: "Hedef Hassasiyet", value: "1-Bit'e Kadar" },
      { label: "Çalışma Biçimi", value: "TensorFlow Lite" },
      { label: "Hedef Donanım", value: "Mikrodenetleyiciler" },
      { label: "Lisans Modeli", value: "Apache 2.0 (GitHub)" },
    ],
    pipelineEyebrow: "Mimari",
    pipelineTitle: "Nodus downscale ve derleme hattı nasıl tasarlanıyor?",
    pipelineSubtitle:
      "Açık kaynak Nodus Compiler reposunu GitHub üzerinden inceleyebilir, her aşamadaki kuantizasyon ve derleme adımlarının gelişimini takip edebilirsiniz.",
    pipelineBadge: "AÇIK KAYNAK AKIŞ · APACHE 2.0",
    pipelineStages: [
      {
        step: "01",
        title: "Temel LLM Grafiği",
        detail: "Önceden eğitilmiş dil modelinin alınması ve katman duyarlılık analizi",
      },
      {
        step: "02",
        title: "Nodus Downscale",
        detail: "Nodus Labs'e özgü yapısal ve ağırlık küçültme yöntemleri",
      },
      {
        step: "03",
        title: "1-Bit Quantizer",
        detail: "Kalite çöküşü olmadan ultra düşük bit seviyesinde sıkıştırma",
      },
      {
        step: "04",
        title: "TFLite Dönüşümü",
        detail: "Kısıtlı bellekler için TensorFlow Lite uyumlu grafik üretimi",
      },
      {
        step: "05",
        title: "MCU Çalıştırma",
        detail: "Gömülü mikrodenetleyiciler üzerinde deterministik LLM çalıştırma",
      },
    ],
    pillarsEyebrow: "Temel Tasarım Hedefleri",
    pillarsTitle: "Bu aracı farklı kılan yaklaşım.",
    pillarsSubtitle:
      "Kapalı bir kara kutu değil; geliştirilmeye açık, net hedefli bir temel: mikrodenetleyici sınıfı donanımlarda gerçek LLM çıkarımı.",
    pillars: [
      {
        index: "01",
        tag: "1-Bit Kalite",
        title: "1 Bitte Dahi Kalite Kaybını Önleme",
        description:
          "Klasik agresif kuantizasyon yöntemleri 4 bitin altında model tutarlılığını ciddi biçimde bozar. Temel araştırmamız, 1-bit düzeyinde bile kaliteyi korumaya odaklanır.",
      },
      {
        index: "02",
        tag: "Özgün Yöntem",
        title: "Nodus'a Özgü Downscale Mimarisi",
        description:
          "Ağırlık temsili, ölçekleme stratejisi ve operatör verimliliğini küçük uç cihazlar için bir araya getiren kendi downscale yöntemlerimizi geliştiriyoruz.",
      },
      {
        index: "03",
        tag: "TensorFlow Lite",
        title: "TensorFlow Lite ve Mikrodenetleyici Uyumu",
        description:
          "TensorFlow Lite uyumluluğu sayesinde geliştiriciler özel çipleri beklemeden doğrudan mevcut mikrodenetleyici ekosistemlerinde deneme yapabilecek.",
      },
      {
        index: "04",
        tag: "Apache 2.0",
        title: "GitHub'da Açık Kaynak ve Geliştirilmeye Açık",
        description:
          "Apache 2.0 lisansıyla GitHub'da herkese açık olarak paylaşıldı; araştırmacılar ve gömülü sistem geliştiricileri kodu inceleyip kendi katkılarını ekleyebiliyor.",
      },
    ],
    openSourceEyebrow: "Açık Kaynak Deposu",
    openSourceTitle: "Apache 2.0 lisansıyla GitHub'da yayında.",
    openSourceBody:
      "Nodus Compiler deposu artık Apache 2.0 lisansıyla GitHub üzerinde herkese açık. Kaynak kodu inceleyin, klonlayın, issue açın veya pull request göndererek mikrodenetleyici odaklı 1-bit derleyici geliştirmesine doğrudan katılın.",
    openSourcePoints: [
      "github.com/gok24code/nodus_compiler adresinde herkese açık GitHub reposu",
      "Araştırma, gömülü projeler ve ticari kullanım için Apache 2.0 lisansı",
      "Topluluk katkısına, issue/PR desteğine ve yeni optimizasyon adımlarına açık mimari",
    ],
    openSourceStatusLabel: "GitHub Reposu · Apache 2.0",
    openSourceStatusValue: "GitHub'da herkese açık",
    openSourceNote:
      "Repoyu inceleyip yıldızlayabilir veya 1-bit kuantizasyon ve derleyici geliştirme sürecinde katkı sağlamak için ekibimizle iletişime geçebilirsiniz.",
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
      "Nodus Labs'in derleyici ve düşük bit kuantizasyon yöntemlerinin programlanabilir FPGA kartları üzerindeki gerçek donanım doğrulamaları.",
    cards: [
      {
        tag: "DEMO 01",
        title: "FPGA Üzerinde 1-Bit Çıkarım",
        metric: "RTL · Bitstream",
        detail: "Özgün kuantize veri yollarının FPGA geliştirme kartlarında doğrulanması.",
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
        desc: "Quantizer, compiler, 1-bit LLM ve TFLite iş birliği",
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
    title: "1-bit derleyicilerden özel silikona birlikte inşa edin.",
    description:
      "Şu anda Aşama 01 kapsamında mikrodenetleyiciler için açık kaynak Model Quantizer & Nodus Compiler aracımızı geliştiriyoruz; sırada FPGA demoları ve Basaltium var. Zor problemleri ilk ilkelerden çözmeyi seviyorsanız sizinle tanışmak isteriz.",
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
          "1-bit LLM teorisi, TensorFlow Lite dönüşümü, gömülü MCU çalışma zamanları ve gelecekteki FPGA/silikon aşamalarında birlikte çalışın.",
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
      "Somut bir çalışmanızı paylaşın (kuantizasyon araştırması, compiler, TFLite/MCU, FPGA/RTL veya ML makalesi)...",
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
      "Üç aşamalı uç yapay zeka mühendisliği: açık kaynak 1-bit LLM derleyici, FPGA donanım demoları ve gelecekteki Basaltium silikonu.",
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
