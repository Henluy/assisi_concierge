"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { STARTER_PACKS } from '@/data/starter-packs';
import VerifiedBadge from '@/components/VerifiedBadge';
import PilgrimPassport from '@/components/PilgrimPassport';

export default function TravelerDashboard() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [user, setUser] = useState<any>(null);
    const [favorites, setFavorites] = useState<any[]>([]);
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const loadDashboard = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                router.push('/dashboard/login');
                return;
            }
            setUser(session.user);

            // Fetch Favorites
            const { data: favs } = await supabase
                .from('user_favorites')
                .select('*')
                .order('created_at', { ascending: false });
            setFavorites(favs || []);

            // Fetch Chat Sessions
            const { data: chats } = await supabase
                .from('chat_sessions')
                .select('*')
                .order('updated_at', { ascending: false });
            setSessions(chats || []);

            setLoading(false);
        };

        loadDashboard();
    }, [router, supabase]);

    if (loading) return (
        <div className="min-h-screen bg-umbrian-stone flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-basilica-gold"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f8f9fa] pb-20">
            {/* Elegant User Header */}
            <div className="bg-white border-b border-gray-100 px-6 py-12 mb-8 shadow-sm">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-8">
                    <div className="w-24 h-24 rounded-full bg-basilica-gold/10 flex items-center justify-center text-3xl shadow-inner border border-basilica-gold/20">
                        👤
                    </div>
                    <div className="text-center md:text-left flex-grow">
                        <h1 className="text-4xl font-heading font-black text-assisi-blue tracking-tighter mb-2">Benvenuto, Viaggiatore</h1>
                        <p className="text-gray-500 font-medium">Il tuo diario personale ad Assisi • {user?.email}</p>
                    </div>
                    <div className="flex gap-4">
                        <Link
                            href="/chat"
                            className="bg-basilica-gold text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-amber-600/20 hover:scale-105 transition-all text-sm"
                        >
                            Inizia Nuova Chat
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Left Column: Favorites */}
                <div className="lg:col-span-2 space-y-10">
                    <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                            ⭐ I Tuoi Preferiti
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {favorites.length > 0 ? favorites.map((fav) => (
                                <div key={fav.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-[10px] font-black uppercase tracking-widest bg-blue-50 text-blue-500 px-2.5 py-1 rounded-lg border border-blue-100">
                                            {fav.item_type}
                                        </span>
                                        <button className="text-gray-300 hover:text-red-500 transition-colors">✕</button>
                                    </div>
                                    <h3 className="font-bold text-gray-800 group-hover:text-basilica-gold transition-colors">{fav.item_name || 'Luogo senza nome'}</h3>
                                    <p className="text-xs text-gray-400 mt-1 line-clamp-1">{fav.metadata?.address || 'Assisi, Italia'}</p>
                                </div>
                            )) : (
                                <div className="col-span-full py-12 bg-white rounded-3xl border-2 border-dashed border-gray-100 text-center">
                                    <p className="text-gray-400 italic font-medium mb-4">Ancora nessun preferito salvato.</p>
                                    <Link href="/chat" className="text-basilica-gold font-bold text-sm hover:underline">Chiedi al bot qualche consiglio →</Link>
                                </div>
                            )}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                            📅 Cronologia Conversazioni
                        </h2>
                        <div className="space-y-3">
                            {sessions.length > 0 ? sessions.map((session) => (
                                <div key={session.id} className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-all cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-lg grayscale group-hover:grayscale-0 transition-all">💬</div>
                                        <div>
                                            <p className="font-bold text-gray-700 group-hover:text-assisi-blue transition-colors">{session.title}</p>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{new Date(session.updated_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <span className="text-basilica-gold opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                                </div>
                            )) : (
                                <p className="py-8 text-gray-400 italic text-center">Nessuna conversazione passata.</p>
                            )}
                        </div>
                    </section>

                    {/* Pilgrim Passport - Gamification */}
                    <section className="mt-10">
                        <PilgrimPassport />
                    </section>
                </div>

                {/* Right Column: Profile & Settings */}
                <div className="space-y-8">
                    {/* STARTER PACKS (Immediate Value) */}
                    <div className="bg-white p-6 rounded-3xl shadow-lg border border-basilica-gold/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-basilica-gold/5 rounded-bl-full -z-0"></div>
                        <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 relative z-10">
                            🗺️ {user?.user_metadata?.language === 'it' ? 'Itinerari Consigliati' : 'Recommended Itineraries'}
                        </h3>

                        <div className="space-y-4 relative z-10">
                            {STARTER_PACKS.map(pack => {
                                // Safe language detection
                                let lang: any = 'it';
                                if (typeof window !== 'undefined') {
                                    const browserLang = navigator.language.split('-')[0];
                                    if (['en', 'it', 'fr', 'de', 'es'].includes(browserLang)) {
                                        lang = browserLang;
                                    }
                                }

                                const title = pack.title[lang as keyof typeof pack.title] || pack.title['en'];
                                const description = pack.description[lang as keyof typeof pack.description] || pack.description['en'];

                                return (
                                    <div key={pack.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{pack.icon}</span>
                                                <span className="text-xs font-black uppercase tracking-widest text-gray-400">{pack.duration} • {pack.stops} stops</span>
                                            </div>
                                            {pack.verified && <VerifiedBadge lang={lang} />}
                                        </div>
                                        <h4 className="font-bold text-gray-800 text-sm group-hover:text-basilica-gold transition-colors">{title}</h4>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{description}</p>
                                        <button
                                            onClick={() => router.push(`/chat?q=Start ${title} itinerary`)}
                                            className="w-full mt-3 py-2 bg-gray-50 text-assisi-blue text-xs font-bold rounded-lg hover:bg-assisi-blue hover:text-white transition-colors"
                                        >
                                            Start Journey
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-lg shadow-gray-200/50 border border-warm-grey-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-6">Profilo Viaggiatore</h3>
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-blue-50 text-blue-500 rounded-xl">📍</div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Origine</p>
                                    <p className="text-sm font-bold text-gray-700">Exploratore Globale</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-green-50 text-green-500 rounded-xl">🕌</div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Interesse Primario</p>
                                    <p className="text-sm font-bold text-gray-700">Storia & Spiritualità</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
                            className="w-full mt-10 py-4 bg-gray-50 text-red-500 font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-95"
                        >
                            Terminer Session
                        </button>
                    </div>

                    <div className="bg-gradient-to-br from-assisi-blue to-blue-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
                        <h3 className="text-lg font-bold mb-3 relative z-10">Prossimo Viaggio?</h3>
                        <p className="text-sm text-blue-100/80 mb-6 relative z-10 font-medium">Chiedi suggerimenti per eventi esclusivi nel 2026.</p>
                        <Link href="/chat" className="inline-block bg-white text-assisi-blue px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest relative z-10 transition-transform hover:scale-105 active:scale-95">
                            Parla Con L&apos;Oracolo
                        </Link>
                        <div className="absolute right-[-20%] bottom-[-20%] text-[10rem] font-black opacity-[0.05] italic tracking-tighter select-none">2026</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
