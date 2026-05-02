import { Metadata } from "next";
import MapClient from "../MapClient";
import placesData from "@/data/places_enriched.json";

type Props = { params: Promise<{ id: string }> };

type Place = {
  id: string;
  name?: string;
  description?: string;
  thumbnail?: string;
  [key: string]: unknown;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const place = (placesData as Place[]).find((p) => p.id === id);

  if (!place) {
    return { title: "Luogo non trovato | Assisi Concierge" };
  }

  const name = place.name ?? id;
  const description =
    place.description ||
    `Scopri ${name} ad Assisi. Informazioni, orari e come arrivare.`;

  return {
    title: `${name} | Assisi Concierge`,
    description,
    openGraph: {
      title: `${name} - Assisi AI Concierge`,
      description,
      images: [place.thumbnail || "/brand_logo.png"],
    },
  };
}

export default async function PlacePage({ params }: Props) {
  const { id } = await params;
  return <MapClient initialSelectedId={id} />;
}

export async function generateStaticParams() {
  return (placesData as Place[])
    .slice(0, 20)
    .map((place) => ({ id: place.id }));
}
