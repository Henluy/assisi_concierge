import { Language } from "@/lib/i18n";

export interface StarterPack {
    id: string;
    title: Record<Language, string>;
    description: Record<Language, string>;
    duration: string; // e.g. "4h"
    icon: string; // Emoji or path
    stops: number;
    verified: boolean;
}

export const STARTER_PACKS: StarterPack[] = [
    {
        id: "express_4h",
        title: {
            en: "Assisi Express: The Essentials",
            it: "Assisi Express: L'Essenziale",
            fr: "Assise Express : Les Incontournables",
            de: "Assisi Express: Das Wesentliche",
            es: "Asís Express: Lo Esencial"
        },
        description: {
            en: "A perfect 4-hour route covering the Basilica of St. Francis, Piazza del Comune, and St. Clare.",
            it: "Un percorso perfetto di 4 ore che copre la Basilica di San Francesco, Piazza del Comune e Santa Chiara.",
            fr: "Un itinéraire parfait de 4h couvrant la Basilique St François, la Place de la Commune et Ste Claire.",
            de: "Eine perfekte 4-Stunden-Route, die die Basilika St. Franziskus, den Piazza del Comune und St. Klara abdeckt.",
            es: "Una ruta perfecta de 4 horas que cubre la Basílica de San Francisco, la Plaza del Común y Santa Clara."
        },
        duration: "4h",
        icon: "⚡",
        stops: 5,
        verified: true
    },
    {
        id: "spiritual_path",
        title: {
            en: "The Spiritual Path",
            it: "Il Cammino Spirituale",
            fr: "Le Chemin Spirituel",
            de: "Der Spirituelle Weg",
            es: "El Camino Espiritual"
        },
        description: {
            en: "Walk in the footsteps of St. Francis: San Damiano, Eremo delle Carceri, and the Porziuncola.",
            it: "Sulle orme di San Francesco: San Damiano, Eremo delle Carceri e la Porziuncola.",
            fr: "Sur les pas de Saint François : San Damiano, Eremo delle Carceri et la Porziuncola.",
            de: "Auf den Spuren des Hl. Franziskus: San Damiano, Eremo delle Carceri und Porziuncola.",
            es: "Sigue los pasos de San Francisco: San Damiano, Eremo delle Carceri y la Porziuncola."
        },
        duration: "6h",
        icon: "🙏",
        stops: 4,
        verified: true
    },
    {
        id: "gastronomy_tour",
        title: {
            en: "Umbrian Flavors",
            it: "Sapori Umbri",
            fr: "Saveurs d'Ombrie",
            de: "Umbrische Aromen",
            es: "Sabores de Umbría"
        },
        description: {
            en: "Discover the best truffle pasta, local wines, and olive oil tastings in the historic center.",
            it: "Scopri la migliore pasta al tartufo, i vini locali e le degustazioni di olio nel centro storico.",
            fr: "Découvrez les meilleures pâtes à la truffe, vins locaux et dégustations d'huile d'olive.",
            de: "Entdecken Sie die beste Trüffelpasta, lokale Weine und Olivenölverkostungen im historischen Zentrum.",
            es: "Descubre la mejor pasta con trufa, vinos locales y catas de aceite de oliva en el centro."
        },
        duration: "3h",
        icon: "🍷",
        stops: 3,
        verified: true
    }
];
