"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Language, detectBrowserLanguage } from '@/lib/i18n';

export default function OfflinePage() {
    const [lang, setLang] = useState<Language>('it');

    useEffect(() => {
        setLang(detectBrowserLanguage());
    }, []);

    const labels = {
        en: {
            title: "You're Offline",
            subtitle: "No internet connection",
            message: "Don't worry! Your saved itineraries and favorites are still available.",
            tips: "Offline Tips",
            tip1: "View your saved places from the Traveler Hub",
            tip2: "Check your downloaded maps",
            tip3: "Review your Pilgrim Passport badges",
            retry: "Try Again",
            home: "Go to Home"
        },
        it: {
            title: "Sei Offline",
            subtitle: "Nessuna connessione internet",
            message: "Non preoccuparti! I tuoi itinerari salvati e i preferiti sono ancora disponibili.",
            tips: "Suggerimenti Offline",
            tip1: "Visualizza i tuoi luoghi salvati dal Hub Viaggiatore",
            tip2: "Controlla le mappe scaricate",
            tip3: "Rivedi i badge del tuo Passaporto Pellegrino",
            retry: "Riprova",
            home: "Vai alla Home"
        },
        fr: {
            title: "Vous êtes Hors Ligne",
            subtitle: "Pas de connexion internet",
            message: "Ne vous inquiétez pas ! Vos itinéraires et favoris sauvegardés sont toujours disponibles.",
            tips: "Conseils Hors Ligne",
            tip1: "Consultez vos lieux sauvegardés depuis le Hub Voyageur",
            tip2: "Vérifiez vos cartes téléchargées",
            tip3: "Revoyez vos badges du Passeport Pèlerin",
            retry: "Réessayer",
            home: "Aller à l'Accueil"
        },
        de: {
            title: "Sie sind Offline",
            subtitle: "Keine Internetverbindung",
            message: "Keine Sorge! Ihre gespeicherten Routen und Favoriten sind weiterhin verfügbar.",
            tips: "Offline-Tipps",
            tip1: "Sehen Sie Ihre gespeicherten Orte im Reisezentrum",
            tip2: "Überprüfen Sie Ihre heruntergeladenen Karten",
            tip3: "Überprüfen Sie Ihre Pilgerpass-Abzeichen",
            retry: "Erneut versuchen",
            home: "Zur Startseite"
        },
        es: {
            title: "Estás Sin Conexión",
            subtitle: "Sin conexión a internet",
            message: "¡No te preocupes! Tus itinerarios y favoritos guardados siguen disponibles.",
            tips: "Consejos Sin Conexión",
            tip1: "Consulta tus lugares guardados desde el Centro de Viajeros",
            tip2: "Revisa tus mapas descargados",
            tip3: "Revisa tus insignias del Pasaporte Peregrino",
            retry: "Reintentar",
            home: "Ir al Inicio"
        }
    };

    const t = labels[lang] || labels['en'];

    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-10 text-center border border-gray-100">
                {/* Offline Icon */}
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-5xl">📡</span>
                </div>

                <h1 className="text-3xl font-heading font-black text-gray-800 mb-2">
                    {t.title}
                </h1>
                <p className="text-gray-400 font-medium mb-6">{t.subtitle}</p>

                <p className="text-gray-600 mb-8 leading-relaxed">
                    {t.message}
                </p>

                {/* Tips */}
                <div className="bg-blue-50 p-6 rounded-2xl text-left mb-8 border border-blue-100">
                    <h3 className="font-bold text-assisi-blue mb-3 flex items-center gap-2">
                        💡 {t.tips}
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">✓</span>
                            {t.tip1}
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">✓</span>
                            {t.tip2}
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-500">✓</span>
                            {t.tip3}
                        </li>
                    </ul>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={handleRetry}
                        className="flex-1 py-4 bg-basilica-gold text-white font-bold rounded-xl hover:bg-amber-600 transition-all shadow-lg"
                    >
                        🔄 {t.retry}
                    </button>
                    <Link
                        href="/"
                        className="flex-1 py-4 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all text-center"
                    >
                        🏠 {t.home}
                    </Link>
                </div>

                {/* Status indicator */}
                <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
                    <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
                    Waiting for connection...
                </div>
            </div>
        </div>
    );
}
