export type Locale = "en" | "tr" | "zh" | "de" | "ja" | "ko" | "es" | "fr";

export interface LocaleOption {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  region: string;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { code: "en", shortLabel: "EN", nativeName: "English", region: "Global" },
  { code: "tr", shortLabel: "TR", nativeName: "Türkçe", region: "Türkiye" },
  { code: "zh", shortLabel: "ZH", nativeName: "简体中文", region: "中国" },
  { code: "de", shortLabel: "DE", nativeName: "Deutsch", region: "DACH" },
  { code: "ja", shortLabel: "JA", nativeName: "日本語", region: "日本" },
  { code: "ko", shortLabel: "KO", nativeName: "한국어", region: "한국" },
  { code: "es", shortLabel: "ES", nativeName: "Español", region: "ES / LatAm" },
  { code: "fr", shortLabel: "FR", nativeName: "Français", region: "FR / EU" },
] as const;

export const DEFAULT_LOCALE: Locale = "en";

export function isValidLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    LOCALE_OPTIONS.some((option) => option.code === value)
  );
}

export interface TranslationDictionary {
  nav: {
    overview: string;
    phase1: string;
    phase2: string;
    phase3: string;
    contributors: string;
    join: string;
    partnerCta: string;
    menu: string;
    close: string;
    soonTag: string;
    liveTag: string;
    languageLabel: string;
    github: string;
  };
  comingSoon: {
    title: string;
    subtitle: string;
    phase2Badge: string;
    phase3Badge: string;
    phase2Note: string;
    phase3Note: string;
    explorePhase1: string;
    backOverview: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroDescription: string;
    heroPrimaryCta: string;
    heroGithubCta: string;
    heroSecondaryCta: string;
    heroJoinCta: string;
    statusRibbonLabel: string;
    statusRibbonValue: string;
    metrics: {
      value: string;
      label: string;
      detail: string;
    }[];
    roadmapEyebrow: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    phases: {
      code: string;
      status: string;
      isActive: boolean;
      title: string;
      summary: string;
      highlights: string[];
      cta: string;
      href: string;
    }[];
    visionEyebrow: string;
    visionTitle: string;
    visionSubtitle: string;
    visionPillars: {
      index: string;
      tag: string;
      title: string;
      description: string;
    }[];
    bridgeEyebrow: string;
    bridgeTitle: string;
    bridgeDescription: string;
    bridgePrimaryCta: string;
    bridgeSecondaryCta: string;
  };
  compiler: {
    breadcrumbCurrent: string;
    eyebrow: string;
    statusPill: string;
    title: string;
    subtitle: string;
    githubCta: string;
    paperCta: string;
    paperShortLabel: string;
    primaryCta: string;
    secondaryCta: string;
    specsStrip: {
      label: string;
      value: string;
    }[];
    pipelineEyebrow: string;
    pipelineTitle: string;
    pipelineSubtitle: string;
    pipelineBadge: string;
    pipelineStages: {
      step: string;
      title: string;
      detail: string;
    }[];
    benchmarksEyebrow: string;
    benchmarksTitle: string;
    benchmarksSubtitle: string;
    benchmarks: {
      metric: string;
      label: string;
      detail: string;
    }[];
    pillarsEyebrow: string;
    pillarsTitle: string;
    pillarsSubtitle: string;
    pillars: {
      index: string;
      tag: string;
      title: string;
      description: string;
    }[];
    openSourceEyebrow: string;
    openSourceTitle: string;
    openSourceBody: string;
    openSourcePoints: string[];
    openSourceStatusLabel: string;
    openSourceStatusValue: string;
    openSourceNote: string;
    openSourceJoinCta: string;
    openSourceContactCta: string;
    nextPhasesTitle: string;
    nextPhase2Label: string;
    nextPhase3Label: string;
  };
  fpga: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cards: {
      tag: string;
      title: string;
      metric: string;
      detail: string;
    }[];
  };
  partner: {
    eyebrow: string;
    title: string;
    description: string;
    rows: { label: string; value: string }[];
    wantBuildText: string;
    wantBuildLink: string;
    exploreCompilerText: string;
    exploreCompilerLink: string;
    formTitle: string;
    nameLabel: string;
    orgLabel: string;
    emailLabel: string;
    phoneLabel: string;
    optionalTag: string;
    fastResponseTag: string;
    phoneHint: string;
    topicLabel: string;
    tracks: {
      id: "BSL-01 Early Access" | "Investment & Strategic" | "Custom Hardware & PCB";
      label: string;
      desc: string;
    }[];
    messageLabel: string;
    messagePlaceholder: string;
    footerNote: string;
    submitButton: string;
    submittingButton: string;
    receiptTitle: string;
    receiptContact: string;
    receiptTopic: string;
    receiptStatus: string;
    receiptStatusValue: string;
    receiptMessage: string;
    receiptFooter: string;
    sendAnother: string;
    validation: {
      name: string;
      org: string;
      email: string;
      phone: string;
      message: string;
      network: string;
      generic: string;
    };
  };
  join: {
    breadcrumbCurrent: string;
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    principles: { title: string; detail: string }[];
    tracksEyebrow: string;
    tracksTitle: string;
    tracksSubtitle: string;
    selectedBtn: string;
    applyBtn: string;
    formEyebrow: string;
    formTitle: string;
    formDescription: string;
    formCardTitle: string;
    reviewRows: { label: string; value: string }[];
    fullName: string;
    roleTrack: string;
    collabQuestion: string;
    email: string;
    phone: string;
    profile: string;
    noteLabel: string;
    notePlaceholder: string;
    footerNote: string;
    sendBtn: string;
    sendingBtn: string;
    receiptTitle: string;
    receiptFooter: string;
    submitAnother: string;
  };
  contributors: {
    breadcrumbCurrent: string;
    eyebrow: string;
    title: string;
    description: string;
    totalNetwork: string;
    participants: string;
    coreTeam: string;
    footprint: string;
    citiesLabel: string;
    countriesLabel: string;
    joinNetworkCta: string;
    allNetwork: string;
    searchPlaceholder: string;
    focusedHub: string;
    regionalDensity: string;
    activeCityHubs: string;
    allCities: string;
    verifiedDirectory: string;
    globalRoster: string;
    resetFilters: string;
    emptyTitle: string;
    emptySub: string;
    noMatchTitle: string;
    noMatchSub: string;
    locate: string;
    mapHint: string;
    globalView: string;
    detailedView: string;
    zoomToCity: string;
  };
  footer: {
    tagline: string;
    rights: string;
    roadmapBadge: string;
  };
  academicSupport: {
    badge: string;
    shortInstitution: string;
    statement: string;
  };
}
