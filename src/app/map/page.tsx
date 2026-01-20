import { Metadata } from 'next';
import MapClient from './MapClient';
import placesData from '@/data/places_enriched.json';

export const metadata: Metadata = {
    title: 'Mappa di Assisi | Concierge IA',
    description: 'Esplora oltre 200 luoghi ad Assisi: Basilicata, San Francesco, ristoranti e gemme nascoste su una mappa interattiva.',
};

export default function MapPage() {
    return <MapClient />;
}

// Optional: Dynamic segments if we wanted to support direct linking with SEO
// But for now we just export the static metadata for the main map.
