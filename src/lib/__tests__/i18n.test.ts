import {
  t,
  detectBrowserLanguage,
  detectLanguageFromHeader,
  formatDate,
  isLanguage,
  SUPPORTED_LANGUAGES,
  FLAGS,
  LANGUAGE_NAMES,
} from "../i18n";

describe("i18n module", () => {
  describe("SUPPORTED_LANGUAGES", () => {
    it("contains exactly the 5 supported languages", () => {
      expect(SUPPORTED_LANGUAGES).toHaveLength(5);
      expect(SUPPORTED_LANGUAGES).toEqual(
        expect.arrayContaining(["fr", "en", "it", "de", "es"]),
      );
    });
  });

  describe("FLAGS / LANGUAGE_NAMES", () => {
    it("has a flag and a name for every supported language", () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        expect(typeof FLAGS[lang]).toBe("string");
        expect(typeof LANGUAGE_NAMES[lang]).toBe("string");
      });
    });
  });

  describe("t()", () => {
    it("returns the translation in the requested language", () => {
      expect(t("common.loading", "en")).toBe("Loading...");
      expect(t("common.loading", "fr")).toBe("Chargement...");
      expect(t("common.loading", "it")).toBe("Caricamento...");
    });

    it("returns the key when the path is missing", () => {
      expect(t("does.not.exist", "en")).toBe("does.not.exist");
    });
  });

  describe("isLanguage()", () => {
    it("accepts only supported codes", () => {
      expect(isLanguage("fr")).toBe(true);
      expect(isLanguage("xx")).toBe(false);
      expect(isLanguage(undefined)).toBe(false);
    });
  });

  describe("detectBrowserLanguage()", () => {
    it("returns the default language on the server", () => {
      expect(detectBrowserLanguage()).toBe("it");
    });
  });

  describe("detectLanguageFromHeader()", () => {
    it("parses Accept-Language and picks the first supported tag", () => {
      expect(detectLanguageFromHeader("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr");
      expect(detectLanguageFromHeader("xx-YY,en;q=0.5")).toBe("en");
      expect(detectLanguageFromHeader(null)).toBe("it");
    });
  });

  describe("formatDate()", () => {
    it("formats a date with a locale-specific style", () => {
      const out = formatDate("2026-04-01", "en");
      expect(typeof out).toBe("string");
      expect(out.length).toBeGreaterThan(0);
    });
  });
});
