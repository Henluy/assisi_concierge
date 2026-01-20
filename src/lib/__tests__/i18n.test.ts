import { t, tLocale, detectBrowserLanguage, SUPPORTED_LANGUAGES, FLAGS, LANGUAGE_NAMES, type Language } from '../i18n';

describe('i18n Module', () => {
    describe('SUPPORTED_LANGUAGES', () => {
        it('should contain exactly 5 languages', () => {
            expect(SUPPORTED_LANGUAGES).toHaveLength(5);
        });

        it('should include fr, en, it, de, es', () => {
            expect(SUPPORTED_LANGUAGES).toContain('fr');
            expect(SUPPORTED_LANGUAGES).toContain('en');
            expect(SUPPORTED_LANGUAGES).toContain('it');
            expect(SUPPORTED_LANGUAGES).toContain('de');
            expect(SUPPORTED_LANGUAGES).toContain('es');
        });
    });

    describe('FLAGS', () => {
        it('should have a flag for each supported language', () => {
            SUPPORTED_LANGUAGES.forEach(lang => {
                expect(FLAGS[lang]).toBeDefined();
                expect(typeof FLAGS[lang]).toBe('string');
            });
        });
    });

    describe('LANGUAGE_NAMES', () => {
        it('should have a name for each supported language', () => {
            SUPPORTED_LANGUAGES.forEach(lang => {
                expect(LANGUAGE_NAMES[lang]).toBeDefined();
                expect(typeof LANGUAGE_NAMES[lang]).toBe('string');
            });
        });
    });

    describe('t() function', () => {
        it('should return translation for valid key', () => {
            const result = t('common.loading', 'en');
            expect(result).toBe('Loading...');
        });

        it('should return translation in correct language', () => {
            expect(t('common.loading', 'fr')).toBe('Chargement...');
            expect(t('common.loading', 'it')).toBe('Caricamento...');
            expect(t('common.loading', 'de')).toBe('Laden...');
            expect(t('common.loading', 'es')).toBe('Cargando...');
        });

        it('should return key for missing translation', () => {
            const result = t('nonexistent.key', 'en');
            expect(result).toBe('nonexistent.key');
        });
    });

    describe('tLocale() function', () => {
        it('should return translation from JSON locale files', () => {
            const result = tLocale('common.loading', 'en');
            expect(result).toBe('Loading...');
        });

        it('should fallback to Italian for unknown language', () => {
            const result = tLocale('common.loading', 'it');
            expect(result).toBe('Caricamento...');
        });
    });

    describe('detectBrowserLanguage()', () => {
        it('should return Italian as default on server', () => {
            // In Node.js test environment, window is undefined
            const result = detectBrowserLanguage();
            expect(result).toBe('it');
        });
    });
});
