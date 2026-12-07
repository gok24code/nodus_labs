import { en, tr } from "./en-tr";
import { zh, ja, ko } from "./asia";
import { de, es, fr } from "./europe";
import type { Locale, TranslationDictionary } from "./types";

export {
  DEFAULT_LOCALE,
  LOCALE_OPTIONS,
  isValidLocale,
  type Locale,
  type LocaleOption,
  type TranslationDictionary,
} from "./types";

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en,
  tr,
  zh,
  de,
  ja,
  ko,
  es,
  fr,
};

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "en";
  const candidates = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];

  for (const raw of candidates) {
    if (!raw) continue;
    const base = raw.toLowerCase().split("-")[0];
    if (base in TRANSLATIONS) {
      return base as Locale;
    }
  }
  return "en";
}
