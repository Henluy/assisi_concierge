"use client";

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MapPin, ChevronLeft, Search, Filter } from 'lucide-react';
import placesData from '@/data/places_enriched.json';
import type { Place } from '@/components/AssisiMap';
import { translations, FLAGS, type Language, detectBrowserLanguage, SUPPORTED_LANGUAGES } from '@/lib/i18n';

// Dynamically import the map component to avoid SSR issues with Leaflet
const AssisiMap = dynamic(() => import('@/components/AssisiMap'), {
    ssr: false,
    loading: () => (
        <div className="h-[500px] bg-gray-100 rounded-2xl animate-pulse flex items-center justify-center">
            <MapPin className="text-gray-300" size={48} />
        </div>
    )
});

// Extract unique types for filtering
const placeTypes = Array.from(new Set(placesData.map((p: any) => p.type)));

interface MapClientProps {
    initialSelectedId?: string;
}

export default function MapClient({ initialSelectedId }: MapClientProps) {
    const [lang, setLang] = useState<Language>('it');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

    const t = translations.map;
    const tc = translations.common;

    useEffect(() => {
        setLang(detectBrowserLanguage());
    }, []);

    // Set initial place if provided
    useEffect(() => {
        if (initialSelectedId) {
            const place = placesData.find(p => p.id === initialSelectedId);
            if (place) setSelectedPlace(place as unknown as Place);
        }
    }, [initialSelectedId]);

    // Filter places based on search and type
    const filteredPlaces = useMemo(() => {
        return placesData.filter((place: any) => {
            const matchesSearch = place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                place.type.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = !selectedType || place.type === selectedType;
            return matchesSearch && matchesType && place.coords;
        });
    }, [searchQuery, selectedType]);

    return (
        <div className="min-h-screen bg-[#FDFBF7] font-sans">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500">
                        <ChevronLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="font-heading font-black text-lg text-assisi-blue tracking-tight">{t.title[lang]}</h1>
                        <p className="text-xs text-gray-400 font-medium">{filteredPlaces.length} {t.placesToDiscover[lang]}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {/* Language Selector */}
                    <div className="flex gap-1">
                        {SUPPORTED_LANGUAGES.map((l) => (
                            <button
                                key={l}
                                onClick={() => setLang(l)}
                                className={`text-lg hover:scale-110 transition-transform ${lang === l ? 'scale-110' : 'opacity-50 grayscale hover:grayscale-0'}`}
                            >
                                {FLAGS[l]}
                            </button>
                        ))}
                    </div>
                    <Link href="/chat" className="bg-basilica-gold text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-colors shadow-md">
                        {tc.askConcierge[lang]}
                    </Link>
                </div>
            </header>

            {/* Search & Filter Bar */}
            <div className="bg-white border-b px-6 py-4 sticky top-[65px] z-40">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input
                            type="text"
                            placeholder={t.searchPlace[lang]}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-basilica-gold focus:bg-white outline-none transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
                        <Filter size={16} className="text-gray-400 flex-shrink-0" />
                        <button
                            onClick={() => setSelectedType(null)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${!selectedType ? 'bg-assisi-blue text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {tc.all[lang]}
                        </button>
                        {placeTypes.slice(0, 5).map((type) => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type === selectedType ? null : type)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${selectedType === type ? 'bg-basilica-gold text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto p-6 space-y-6">
                {/* Map */}
                <AssisiMap
                    places={filteredPlaces as Place[]}
                    height="60vh"
                    onMarkerClick={(place) => setSelectedPlace(place)}
                />

                {/* Selected Place Detail Card */}
                {selectedPlace && (
                    <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-heading font-black text-assisi-blue">{selectedPlace.name}</h2>
                                <p className="text-sm text-basilica-gold font-bold">{selectedPlace.type}</p>
                            </div>
                            <button onClick={() => setSelectedPlace(null)} className="text-gray-400 hover:text-gray-600 text-2xl font-light">&times;</button>
                        </div>
                        {selectedPlace.description && (
                            <p className="mt-4 text-gray-600 text-sm leading-relaxed">{selectedPlace.description}</p>
                        )}
                        <div className="mt-4 flex gap-3">
                            <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPlace.coords.lat},${selectedPlace.coords.lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-assisi-blue text-white py-3 rounded-xl text-center text-xs font-black uppercase tracking-widest hover:bg-blue-900 transition-colors"
                            >
                                {t.getDirections[lang]}
                            </a>
                            <Link
                                href={`/chat?q=${encodeURIComponent(selectedPlace.name)}`}
                                className="flex-1 bg-basilica-gold text-white py-3 rounded-xl text-center text-xs font-black uppercase tracking-widest hover:bg-amber-600 transition-colors"
                            >
                                {t.askAI[lang]}
                            </Link>
                        </div>
                    </div>
                )}

                {/* Places List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredPlaces.map((place: any) => (
                        <div
                            key={place.id}
                            onClick={() => setSelectedPlace(place)}
                            className={`bg-white rounded-2xl p-5 shadow-md border cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all group ${selectedPlace?.id === place.id ? 'border-basilica-gold ring-1 ring-basilica-gold' : 'border-gray-100'}`}
                        >
                            <h3 className="font-heading font-bold text-assisi-blue group-hover:text-basilica-gold transition-colors">{place.name}</h3>
                            <p className="text-xs text-gray-400 font-medium mt-1">{place.type}</p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
