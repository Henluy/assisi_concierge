/**
 * Centralized Translation System for Assisi Concierge
 *
 * Supports: French (fr), English (en), Italian (it), German (de), Spanish (es)
 */

import frLocale from "@/locales/fr.json";
import enLocale from "@/locales/en.json";
import itLocale from "@/locales/it.json";
import deLocale from "@/locales/de.json";
import esLocale from "@/locales/es.json";

export type Language = "fr" | "en" | "it" | "de" | "es";

export const SUPPORTED_LANGUAGES: Language[] = ["fr", "en", "it", "de", "es"];
export const DEFAULT_LANGUAGE: Language = "it";

export const FLAGS: Record<Language, string> = {
  fr: "🇫🇷",
  en: "🇬🇧",
  it: "🇮🇹",
  de: "🇩🇪",
  es: "🇪🇸",
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: "Français",
  en: "English",
  it: "Italiano",
  de: "Deutsch",
  es: "Español",
};

type LocaleShape = typeof itLocale;

const locales: Record<Language, LocaleShape> = {
  fr: frLocale as LocaleShape,
  en: enLocale as LocaleShape,
  it: itLocale,
  de: deLocale as LocaleShape,
  es: esLocale as LocaleShape,
};

export function isLanguage(value: unknown): value is Language {
  return (
    typeof value === "string" && SUPPORTED_LANGUAGES.includes(value as Language)
  );
}

/**
 * Get translation using dot notation
 * Usage: t('common.backHome', 'fr') => "← Retour"
 */
export function t(key: string, lang: Language): string {
  const locale = locales[lang] || locales[DEFAULT_LANGUAGE];
  const keys = key.split(".");
  let result: unknown = locale;

  for (const k of keys) {
    if (
      result &&
      typeof result === "object" &&
      k in (result as Record<string, unknown>)
    ) {
      result = (result as Record<string, unknown>)[k];
    } else {
      return key;
    }
  }

  return typeof result === "string" ? result : key;
}

/**
 * Hook for browser language detection
 */
export function detectBrowserLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  const browserLang = navigator.language.split("-")[0];
  return isLanguage(browserLang) ? browserLang : DEFAULT_LANGUAGE;
}

export function detectLanguageFromHeader(
  acceptLanguage: string | null,
): Language {
  if (!acceptLanguage) return DEFAULT_LANGUAGE;
  const tags = acceptLanguage
    .split(",")
    .map((s) => s.split(";")[0].trim().split("-")[0].toLowerCase());
  for (const tag of tags) {
    if (isLanguage(tag)) return tag;
  }
  return DEFAULT_LANGUAGE;
}

const LOCALE_MAP: Record<Language, string> = {
  fr: "fr-FR",
  en: "en-GB",
  it: "it-IT",
  de: "de-DE",
  es: "es-ES",
};

/** Format a date in the user's locale (long form). */
export function formatDate(
  date: Date | string | number,
  lang: Language,
): string {
  const d = typeof date === "object" ? date : new Date(date);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    dateStyle: "long",
  }).format(d);
}

/** Format a clock time in the user's locale (short form). */
export function formatTime(
  date: Date | string | number,
  lang: Language,
): string {
  const d = typeof date === "object" ? date : new Date(date);
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    timeStyle: "short",
  }).format(d);
}

/**
 * Get all translations for a specific section
 */
export function getSection<K extends keyof LocaleShape>(
  section: K,
  lang: Language,
): LocaleShape[K] {
  const locale = locales[lang] || locales[DEFAULT_LANGUAGE];
  return locale[section];
}

// --- Legacy Support ---
// Reconstruct the old translations object structure: section.key[lang]

type LegacyMap = Record<string, Record<string, Record<Language, string>>> &
  Record<Language, LocaleShape["chat"]>;

const sections: Array<keyof LocaleShape> = [
  "common",
  "auth",
  "map",
  "chat",
  "myTravels",
  "dashboard",
  "login",
  "callback",
  "admin",
  "home",
];

const legacyTranslations = {} as LegacyMap;

sections.forEach((section) => {
  const sectionMap: Record<string, Record<Language, string>> = {};
  const baseSection = locales[DEFAULT_LANGUAGE][section] as Record<
    string,
    string
  >;
  for (const key of Object.keys(baseSection)) {
    sectionMap[key] = {
      fr:
        (locales.fr[section] as Record<string, string>)?.[key] ??
        baseSection[key],
      en:
        (locales.en[section] as Record<string, string>)?.[key] ??
        baseSection[key],
      it: baseSection[key],
      de:
        (locales.de[section] as Record<string, string>)?.[key] ??
        baseSection[key],
      es:
        (locales.es[section] as Record<string, string>)?.[key] ??
        baseSection[key],
    };
  }
  (legacyTranslations as unknown as Record<string, unknown>)[
    section as string
  ] = sectionMap;
});

SUPPORTED_LANGUAGES.forEach((lang) => {
  (legacyTranslations as unknown as Record<string, unknown>)[lang] =
    locales[lang].chat;
});

export const TRANSLATIONS = legacyTranslations;
export const translations = legacyTranslations;
