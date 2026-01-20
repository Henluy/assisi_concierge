"use client";

import { useState } from 'react';
import { Language, detectBrowserLanguage } from '@/lib/i18n';

interface SharePostcardButtonProps {
    lang?: Language;
}

export default function SharePostcardButton({ lang }: SharePostcardButtonProps) {
    const [loading, setLoading] = useState(false);
    const [shareUrl, setShareUrl] = useState<string | null>(null);
    const currentLang = lang || detectBrowserLanguage();

    const labels = {
        en: { generate: "Generate Postcard", share: "Share Journey", copied: "Link Copied!" },
        it: { generate: "Genera Cartolina", share: "Condividi Viaggio", copied: "Link Copiato!" },
        fr: { generate: "Générer Carte Postale", share: "Partager Voyage", copied: "Lien Copié!" },
        de: { generate: "Postkarte Erstellen", share: "Reise Teilen", copied: "Link Kopiert!" },
        es: { generate: "Generar Postal", share: "Compartir Viaje", copied: "¡Enlace Copiado!" }
    };

    const t = labels[currentLang] || labels['en'];

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/postcard/generate', { method: 'POST' });
            if (res.ok) {
                const data = await res.json();
                const fullUrl = `${window.location.origin}${data.shareUrl}`;
                setShareUrl(fullUrl);

                // Auto-copy to clipboard
                await navigator.clipboard.writeText(fullUrl);
            }
        } catch (error) {
            console.error('Failed to generate postcard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (shareUrl) {
        return (
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center">
                <p className="text-green-700 font-bold text-sm mb-2">✅ {t.copied}</p>
                <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="w-full text-xs bg-white p-2 rounded-lg border border-green-200 text-center text-gray-600"
                />
                <div className="flex gap-2 mt-3 justify-center">
                    <a
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=My Assisi Journey!`}
                        target="_blank"
                        className="bg-blue-400 text-white px-4 py-2 rounded-lg text-xs font-bold"
                    >
                        𝕏 Twitter
                    </a>
                    <a
                        href={`https://wa.me/?text=${encodeURIComponent('Check out my Assisi journey! ' + shareUrl)}`}
                        target="_blank"
                        className="bg-green-500 text-white px-4 py-2 rounded-lg text-xs font-bold"
                    >
                        WhatsApp
                    </a>
                </div>
            </div>
        );
    }

    return (
        <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
        >
            {loading ? (
                <span className="animate-spin">⏳</span>
            ) : (
                <>
                    <span>📮</span>
                    <span className="text-sm uppercase tracking-widest">{t.generate}</span>
                </>
            )}
        </button>
    );
}
