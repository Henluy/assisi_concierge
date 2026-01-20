"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import Link from 'next/link';
import { Language, detectBrowserLanguage } from '@/lib/i18n';

interface PostcardData {
    title: Record<Language, string>;
    locations_visited: number;
    created_at: string;
}

export default function PostcardPage() {
    const params = useParams();
    const [lang, setLang] = useState<Language>('it');
    const [postcard, setPostcard] = useState<PostcardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const supabase = createClient();

    useEffect(() => {
        setLang(detectBrowserLanguage());
        loadPostcard();
    }, []);

    const loadPostcard = async () => {
        try {
            const token = params.token as string;

            const { data, error: fetchError } = await supabase
                .from('user_postcards')
                .select('title, locations_visited, created_at')
                .eq('share_token', token)
                .single();

            if (fetchError || !data) {
                setError('Postcard not found');
            } else {
                setPostcard(data);
            }
        } catch (err) {
            setError('Failed to load postcard');
        } finally {
            setLoading(false);
        }
    };

    const labels = {
        en: {
            visitedPlaces: "places visited in Assisi",
            shareText: "Share your journey too!",
            startBtn: "Start Your Journey",
            poweredBy: "Powered by Assisi Concierge AI"
        },
        it: {
            visitedPlaces: "luoghi visitati ad Assisi",
            shareText: "Condividi anche tu il tuo viaggio!",
            startBtn: "Inizia il Tuo Viaggio",
            poweredBy: "Powered by Assisi Concierge AI"
        },
        fr: {
            visitedPlaces: "lieux visités à Assise",
            shareText: "Partagez aussi votre voyage !",
            startBtn: "Commencez Votre Voyage",
            poweredBy: "Powered by Assisi Concierge AI"
        },
        de: {
            visitedPlaces: "Orte in Assisi besucht",
            shareText: "Teile auch deine Reise!",
            startBtn: "Starte Deine Reise",
            poweredBy: "Powered by Assisi Concierge AI"
        },
        es: {
            visitedPlaces: "lugares visitados en Asís",
            shareText: "¡Comparte tu viaje también!",
            startBtn: "Comienza Tu Viaje",
            poweredBy: "Powered by Assisi Concierge AI"
        }
    };

    const t = labels[lang] || labels['en'];

    if (loading) {
        return (
            <div className="min-h-screen bg-umbrian-stone flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-basilica-gold"></div>
            </div>
        );
    }

    if (error || !postcard) {
        return (
            <div className="min-h-screen bg-umbrian-stone flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
                    <p className="text-4xl mb-4">📭</p>
                    <p className="text-gray-600 font-medium">{error || 'Postcard not found'}</p>
                    <Link href="/" className="mt-6 inline-block bg-basilica-gold text-white px-6 py-3 rounded-xl font-bold">
                        Go Home
                    </Link>
                </div>
            </div>
        );
    }

    const postcardTitle = postcard.title[lang] || postcard.title['en'] || 'My Assisi Journey';

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-6">
            {/* Postcard Card */}
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-lg w-full border-8 border-white relative">
                {/* Stamp */}
                <div className="absolute top-4 right-4 w-16 h-16 bg-red-100 rounded-lg border-2 border-dashed border-red-300 flex items-center justify-center transform rotate-6">
                    <span className="text-2xl">🛂</span>
                </div>

                {/* Header Image Area */}
                <div className="h-48 bg-gradient-to-r from-assisi-blue to-blue-800 relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-8xl opacity-20">⛪</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-6">
                        <h1 className="text-3xl font-heading font-black text-white drop-shadow-lg">
                            {postcardTitle}
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8">
                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-20 h-20 bg-basilica-gold/10 rounded-2xl flex items-center justify-center">
                            <span className="text-4xl font-black text-basilica-gold">{postcard.locations_visited}</span>
                        </div>
                        <div>
                            <p className="text-lg font-bold text-gray-800">{t.visitedPlaces}</p>
                            <p className="text-xs text-gray-400">
                                {new Date(postcard.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    {/* CTA */}
                    <div className="border-t border-gray-100 pt-6 text-center">
                        <p className="text-sm text-gray-500 mb-4">{t.shareText}</p>
                        <Link
                            href="/"
                            className="inline-block bg-basilica-gold text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-amber-600 transition-all shadow-lg"
                        >
                            {t.startBtn}
                        </Link>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-[10px] text-gray-300 mt-8 font-mono">
                        {t.poweredBy}
                    </p>
                </div>
            </div>
        </div>
    );
}
