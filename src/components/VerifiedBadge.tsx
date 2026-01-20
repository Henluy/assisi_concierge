"use client";

import { useMemo } from 'react';
import { translations, getSection, tLocale, Language, detectBrowserLanguage } from '@/lib/i18n';

export default function VerifiedBadge({ lang }: { lang?: Language }) {
    // Use passed lang or fallback to detection
    const currentLang = lang || (typeof window !== 'undefined' ? detectBrowserLanguage() : 'cn'); // 'cn' is fallback? 'it' is safer. Let's use 'it'

    // Simple labels map to avoid complex import loops if i18n isn't perfect yet
    const labels: Record<string, string> = {
        en: "Verified by Locals",
        it: "Verificato dai Locali",
        fr: "Vérifié par les Locaux",
        de: "Von Einheimischen geprüft",
        es: "Verificado por Locales"
    };

    const label = labels[currentLang] || labels['it'];

    return (
        <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-green-50 border border-green-200 rounded-full shadow-sm" title={label}>
            <span className="text-green-600 text-[10px]">✅</span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-green-700 font-sans">
                {label}
            </span>
        </div>
    );
}
