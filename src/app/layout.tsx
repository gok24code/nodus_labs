import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { WebMcpProvider } from "@/components/WebMcpProvider";
import { TrafficTracker } from "@/components/TrafficTracker";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getSiteUrl, NODUS_COMPILER_REPO_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nodus Labs | 1.58-Bit Ternary Compiler, FPGA Demos & Edge AI Silicon",
    template: "%s | Nodus Labs",
  },
  description:
    "Nodus Labs builds edge AI in three phases: Phase 01 open-source Model Quantizer & Nodus Compiler for 1.58-bit ternary PTQ (FWHT + Hessian-GPTQ) and freestanding C99 on microcontrollers, followed by Phase 02 FPGA demos and Phase 03 Basaltium silicon.",
  keywords: [
    "Nodus Labs",
    "Model Quantizer",
    "Nodus Compiler",
    "1.58-Bit Ternary",
    "Post-Training Quantization",
    "FWHT",
    "Hessian GPTQ",
    "Freestanding C99",
    "Microcontroller AI",
    "FPGA Demos",
    "Basaltium",
    "Edge AI",
    "Open Source Quantization",
    "Apache 2.0",
  ],
  authors: [{ name: "Nodus Labs" }],
  creator: "Nodus Labs",
  publisher: "Nodus Labs",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Nodus Labs",
    title: "Nodus Labs | 1.58-Bit Ternary Compiler, FPGA Demos & Basaltium Roadmap",
    description:
      "Three-phase Edge AI engineering: Phase 01 open-source 1.58-bit ternary PTQ compiler (FWHT + Hessian-GPTQ) and zero-libc freestanding C99 runtime for microcontrollers, Phase 02 FPGA demos, and Phase 03 Basaltium silicon.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nodus Labs | 1.58-Bit Ternary Compiler, FPGA Demos & Basaltium Roadmap",
    description:
      "Phase 01 active: open-source 1.58-bit ternary PTQ compiler (FWHT + Hessian-GPTQ) emitting zero-libc freestanding C99 for microcontrollers. Phase 02 FPGA & Phase 03 Basaltium coming soon.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0B" },
  ],
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('nodus-theme-v2');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}else{document.documentElement.dataset.theme='light';}}catch(e){document.documentElement.dataset.theme='light';}})();`;

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Nodus Labs",
      url: siteUrl,
      sameAs: [NODUS_COMPILER_REPO_URL],
      sponsor: {
        "@type": "CollegeOrUniversity",
        name: "Isparta Uygulamalı Bilimler Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü",
        alternateName:
          "Department of Computer Engineering, Faculty of Technology, Isparta University of Applied Sciences",
      },
      description:
        "Hardware company designing hardwired Edge AI silicon (Basaltium BSL-01) and vertically integrated PCB, SoM, firmware, and embedded systems.",
      knowsAbout: [
        "Hardwired Edge AI Silicon",
        "Application-Specific Integrated Circuits (ASIC)",
        "FPGA Prototyping",
        "High-Speed Multi-Layer PCB Engineering",
        "Bare-Metal Embedded Firmware",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Nodus Labs",
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: "en-US",
    },
    {
      "@type": "Product",
      "@id": `${siteUrl}/technical#bsl-01`,
      name: "Basaltium (BSL-01)",
      sku: "BSL-01",
      mpn: "BSL-01",
      category: "Edge AI Semiconductor / ASIC",
      brand: {
        "@type": "Brand",
        name: "Nodus Labs",
      },
      manufacturer: { "@id": `${siteUrl}/#organization` },
      description:
        "Application-specific hardwired Edge AI silicon with quantized neural network weights built directly into metal-layer logic. 0 MB external VRAM, sub-millisecond deterministic latency, and 0.8 to 2.5 W passive cooling in a 9x9 mm QFN-64 package.",
      url: `${siteUrl}/technical`,
      additionalProperty: [
        { "@type": "PropertyValue", name: "External VRAM", value: "0 MB" },
        { "@type": "PropertyValue", name: "Inference Latency", value: "< 1.0 ms deterministic" },
        { "@type": "PropertyValue", name: "Power Envelope", value: "0.8 W to 2.5 W passive" },
        { "@type": "PropertyValue", name: "Package", value: "QFN-64 (9x9 mm)" },
        { "@type": "PropertyValue", name: "Numeric Precision", value: "INT4 / INT8 / Binary-Ternary" },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What is Nodus Labs Basaltium (BSL-01)?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Basaltium (BSL-01) is a hardwired Edge AI silicon chip designed by Nodus Labs that builds trained neural network weights into on-die logic, removing external VRAM for sub-millisecond deterministic inference under 2.5 W passive cooling.",
          },
        },
        {
          "@type": "Question",
          name: "Why does BSL-01 require 0 MB of external VRAM?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Instead of fetching model weights from off-die LPDDR memory over a power-hungry bus, BSL-01 bakes quantized weights directly into metal-layer silicon gates via the NODUS-CC compiler, eliminating over 80% of data-movement energy overhead.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <link rel="webmcp" href="/.well-known/webmcp.json" />
        <link rel="alternate" type="text/plain" title="LLMs Index" href="/llms.txt" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-obsidian text-silkscreen font-sans antialiased selection:bg-copper/15 selection:text-silkscreen">
        <LanguageProvider>
          <WebMcpProvider />
          <TrafficTracker />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
