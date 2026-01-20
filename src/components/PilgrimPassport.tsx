"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { BADGES, Badge } from '@/data/badges';
import { Language, detectBrowserLanguage } from '@/lib/i18n';
import SharePostcardButton from '@/components/SharePostcardButton';

interface UserBadge {
    id: string;
    badge_type: string;
    badge_name: Record<Language, string>;
    badge_icon: string;
    earned_at: string;
}

export default function PilgrimPassport() {
    const [lang, setLang] = useState<Language>('it');
    const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
    const [totalCheckIns, setTotalCheckIns] = useState(0);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        setLang(detectBrowserLanguage());
        loadPassportData();
    }, []);

    const loadPassportData = async () => {
        try {
            const res = await fetch('/api/gamification/check-in');
            if (res.ok) {
                const data = await res.json();
                setUserBadges(data.badges || []);
                setTotalCheckIns(data.totalCheckIns || 0);
            }
        } catch (error) {
            console.error('Failed to load passport data:', error);
        } finally {
            setLoading(false);
        }
    };

    const labels = {
        en: {
            title: "Digital Pilgrim Passport",
            subtitle: "Your Assisi Journey",
            locations: "Locations Visited",
            badges: "Badges Earned",
            locked: "Locked",
            unlocked: "Unlocked"
        },
        it: {
            title: "Passaporto del Pellegrino",
            subtitle: "Il tuo viaggio ad Assisi",
            locations: "Luoghi Visitati",
            badges: "Badge Ottenuti",
            locked: "Bloccato",
            unlocked: "Sbloccato"
        },
        fr: {
            title: "Passeport du Pèlerin",
            subtitle: "Votre voyage à Assise",
            locations: "Lieux Visités",
            badges: "Badges Obtenus",
            locked: "Verrouillé",
            unlocked: "Déverrouillé"
        },
        de: {
            title: "Digitaler Pilgerpass",
            subtitle: "Ihre Assisi-Reise",
            locations: "Besuchte Orte",
            badges: "Verdiente Abzeichen",
            locked: "Gesperrt",
            unlocked: "Freigeschaltet"
        },
        es: {
            title: "Pasaporte del Peregrino",
            subtitle: "Tu viaje a Asís",
            locations: "Lugares Visitados",
            badges: "Insignias Obtenidas",
            locked: "Bloqueado",
            unlocked: "Desbloqueado"
        }
    };

    const t = labels[lang] || labels['en'];

    const earnedBadgeTypes = userBadges.map(b => b.badge_type);

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-lg animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-20 bg-gray-100 rounded"></div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-3xl shadow-lg border border-basilica-gold/20 relative overflow-hidden">
            {/* Decorative Stamp */}
            <div className="absolute top-2 right-2 opacity-10 text-6xl rotate-12">🛂</div>

            <h3 className="text-lg font-heading font-bold text-franciscan-brown mb-1 flex items-center gap-2">
                🛂 {t.title}
            </h3>
            <p className="text-xs text-gray-500 mb-6">{t.subtitle}</p>

            {/* Stats */}
            <div className="flex gap-4 mb-6">
                <div className="flex-1 bg-white p-4 rounded-xl text-center shadow-sm border border-gray-100">
                    <p className="text-3xl font-black text-assisi-blue">{totalCheckIns}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{t.locations}</p>
                </div>
                <div className="flex-1 bg-white p-4 rounded-xl text-center shadow-sm border border-gray-100">
                    <p className="text-3xl font-black text-basilica-gold">{userBadges.length}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{t.badges}</p>
                </div>
            </div>

            {/* Badge Grid */}
            <div className="grid grid-cols-2 gap-3">
                {BADGES.map((badge: Badge) => {
                    const isEarned = earnedBadgeTypes.includes(badge.type);
                    const badgeName = badge.name[lang] || badge.name['en'];
                    const badgeDesc = badge.description[lang] || badge.description['en'];

                    return (
                        <div
                            key={badge.type}
                            className={`relative p-4 rounded-xl border transition-all ${isEarned
                                ? 'bg-white border-basilica-gold/30 shadow-md'
                                : 'bg-gray-50 border-gray-100 opacity-50 grayscale'
                                }`}
                        >
                            <span className="text-2xl">{badge.icon}</span>
                            <p className="font-bold text-sm text-gray-800 mt-1">{badgeName}</p>
                            <p className="text-[10px] text-gray-500 line-clamp-2">{badgeDesc}</p>

                            {isEarned ? (
                                <span className="absolute top-2 right-2 text-[8px] font-black uppercase tracking-wider bg-green-100 text-green-700 px-1.5 py-0.5 rounded-md">
                                    ✓ {t.unlocked}
                                </span>
                            ) : (
                                <span className="absolute top-2 right-2 text-[8px] font-black uppercase tracking-wider bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-md">
                                    🔒 {t.locked}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Share Postcard Button */}
            <div className="mt-6">
                <SharePostcardButton lang={lang} />
            </div>
        </div>
    );
}
