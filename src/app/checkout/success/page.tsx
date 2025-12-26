'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { TRANSLATIONS, Language } from '@/lib/i18n';

export default function CheckoutSuccessPage() {
    const [lang, setLang] = useState<Language>('fr');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const browserLang = navigator.language.split('-')[0];
            if (['fr', 'en', 'it', 'de', 'es'].includes(browserLang)) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setLang(browserLang as Language);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const t = TRANSLATIONS[lang];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
                <div className="text-6xl mb-6">🎉</div>
                <h1 className="text-3xl font-bold text-gray-800 mb-4">
                    {t.payment_success}
                </h1>
                <p className="text-gray-600 mb-8">
                    {t.payment_desc}
                </p>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
                    <p className="text-green-800 text-sm">
                        {t.booking_confirmed}
                    </p>
                </div>

                <div className="space-y-3">
                    <Link
                        href="/chat"
                        className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                        {t.back_chat}
                    </Link>
                    <Link
                        href="/"
                        className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                        {t.home}
                    </Link>
                </div>
            </div>
        </div>
    );
}
