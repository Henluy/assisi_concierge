"use client";

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { detectBrowserLanguage } from '@/lib/i18n';

function ConnectContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [lang, setLang] = useState('it');
    const [hotelName, setHotelName] = useState('');

    useEffect(() => {
        setLang(detectBrowserLanguage());

        // Get hotel name from URL params (e.g. ?hotel=Giotto)
        const hotel = searchParams.get('hotel');
        if (hotel) {
            setHotelName(hotel);
            // Save context for personalization
            if (typeof window !== 'undefined') {
                localStorage.setItem('assisi_context', JSON.stringify({
                    source: 'hotel_qr',
                    hotel_name: hotel,
                    connected_at: new Date().toISOString()
                }));
            }
        }
    }, [searchParams]);

    const t = {
        en: {
            welcome: "Welcome to Assisi!",
            guestCategories: "Special Guest at",
            start: "Start Exploring Now",
            wifi: "You are connected to Hotel Wi-Fi",
            desc: "Your personal AI concierge is ready to guide you."
        },
        it: {
            welcome: "Benvenuto ad Assisi!",
            guestCategories: "Ospite Speciale presso",
            start: "Inizia a Esplorare",
            wifi: "Sei connesso al Wi-Fi dell'Hotel",
            desc: "Il tuo concierge AI personale è pronto a guidarti."
        },
        fr: {
            welcome: "Bienvenue à Assise !",
            guestCategories: "Invité Spécial à",
            start: "Commencer l'exploration",
            wifi: "Vous êtes connecté au Wi-Fi de l'hôtel",
            desc: "Votre concierge AI personnel est prêt à vous guider."
        },
        de: {
            welcome: "Willkommen in Assisi!",
            guestCategories: "Besonderer Gast bei",
            start: "Jetzt erkunden",
            wifi: "Sie sind mit dem Hotel-WLAN verbunden",
            desc: "Ihr persönlicher KI-Concierge ist bereit, Sie zu führen."
        },
        es: {
            welcome: "¡Bienvenido a Asís!",
            guestCategories: "Huésped Especial en",
            start: "Empieza a explorar",
            wifi: "Estás conectado al Wi-Fi del Hotel",
            desc: "Tu conserje personal de IA está listo para guiarte."
        }
    };

    const content = t[lang as keyof typeof t] || t.en;

    return (
        <div className="min-h-screen bg-umbrian-stone flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <Image src="/pattern_bg.png" alt="pattern" fill className="object-cover" />
            </div>

            <div className="z-10 bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full border border-basilica-gold/20 animate-in fade-in zoom-in duration-500">
                <div className="mx-auto w-24 h-24 bg-basilica-gold/10 rounded-full flex items-center justify-center mb-6">
                    <span className="text-4xl">🏨</span>
                </div>

                <h1 className="text-3xl font-heading font-black text-assisi-blue mb-2">
                    {content.welcome}
                </h1>

                {hotelName && (
                    <div className="bg-blue-50 text-assisi-blue px-4 py-2 rounded-lg inline-block text-sm font-bold mb-6 border border-blue-100">
                        {content.guestCategories} {hotelName}
                    </div>
                )}

                <p className="text-gray-600 mb-8 leading-relaxed">
                    {content.desc}
                </p>

                <div className="flex flex-col gap-4">
                    <button
                        onClick={() => router.push('/chat?context=hotel_guest')}
                        className="w-full py-4 bg-basilica-gold text-white font-black uppercase tracking-widest rounded-xl hover:bg-amber-600 transition-all shadow-lg hover:shadow-xl active:scale-95"
                    >
                        {content.start}
                    </button>
                    <button
                        onClick={() => router.push('/map')}
                        className="w-full py-4 bg-white text-assisi-blue border-2 border-assisi-blue/10 font-bold uppercase tracking-widest rounded-xl hover:bg-gray-50 transition-all"
                    >
                        🗺️ Map
                    </button>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-400">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    {content.wifi}
                </div>
            </div>
        </div>
    );
}

export default function ConnectPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-umbrian-stone flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-basilica-gold"></div>
            </div>
        }>
            <ConnectContent />
        </Suspense>
    );
}
