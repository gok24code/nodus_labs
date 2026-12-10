import type { Locale } from "./i18n/types";

export const NODUS_COMPILER_REPO_URL =
  "https://github.com/gok24code/nodus_compiler/";
export const NODUS_COMPILER_REPO_SLUG = "gok24code/nodus_compiler";
export const NODUS_COMPILER_LICENSE = "Apache 2.0";
export const NODUS_COMPILER_PAPER_URL = "/docs/nodus_documentary_en.pdf";

export const NODUS_COMPILER_PAPER_URLS: Record<Locale, string> = {
  tr: "/docs/nodus_documentary.pdf",
  en: "/docs/nodus_documentary_en.pdf",
  de: "/docs/nodus_documentary_de.pdf",
  es: "/docs/nodus_documentary_es.pdf",
  fr: "/docs/nodus_documentary_fr.pdf",
  zh: "/docs/nodus_documentary_zh.pdf",
  ja: "/docs/nodus_documentary_ja.pdf",
  ko: "/docs/nodus_documentary_ko.pdf",
};

export function getCompilerPaperUrl(locale: Locale): string {
  return NODUS_COMPILER_PAPER_URLS[locale] ?? NODUS_COMPILER_PAPER_URL;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "https://noduslabs.com";
}
