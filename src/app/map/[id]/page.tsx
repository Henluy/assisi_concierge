import { Metadata } from 'next';
import MapClient from '../MapClient';
import placesData from '@/data/places_enriched.json';

interface Props {
    params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const place = placesData.find(p => p.id === id);

    if (!place) {
        return {
            title: 'Luogo non trovato | Assisi Concierge',
        };
    }

    return {
        title: `${place.name} | Assisi Concierge`,
        description: place.description || `Scopri ${place.name} ad Assisi. Informazioni, orari e come arrivare.`,
        openGraph: {
            title: `${place.name} - Assisi AI Concierge`,
            description: place.description || `Dettagli e mappa per ${place.name} ad Assisi.`,
            images: [place.thumbnail || '/brand_logo.png'],
        }
    };
}

export default async function PlacePage({ params }: Props) {
    const { id } = await params;
    return <MapClient initialSelectedId={id} />;
}

export async function generateStaticParams() {
    // For SEO, we can pre-render the top 20 landmarks
    return placesData.slice(0, 20).map((place) => ({
        id: place.id,
    }));
}
