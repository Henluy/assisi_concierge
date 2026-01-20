import { Language } from "@/lib/i18n";

export interface Badge {
    type: string;
    name: Record<Language, string>;
    description: Record<Language, string>;
    icon: string;
    requirement: string; // How to earn it
    threshold: number; // Number of check-ins/actions required
}

export const BADGES: Badge[] = [
    {
        type: "pilgrim",
        name: {
            en: "Pilgrim",
            it: "Pellegrino",
            fr: "Pèlerin",
            de: "Pilger",
            es: "Peregrino"
        },
        description: {
            en: "Visited 5 sacred sites in Assisi.",
            it: "Hai visitato 5 siti sacri ad Assisi.",
            fr: "Vous avez visité 5 sites sacrés à Assise.",
            de: "Sie haben 5 heilige Stätten in Assisi besucht.",
            es: "Has visitado 5 lugares sagrados en Asís."
        },
        icon: "🙏",
        requirement: "church",
        threshold: 5
    },
    {
        type: "explorer",
        name: {
            en: "Explorer",
            it: "Esploratore",
            fr: "Explorateur",
            de: "Entdecker",
            es: "Explorador"
        },
        description: {
            en: "Discovered 10 unique locations.",
            it: "Hai scoperto 10 luoghi unici.",
            fr: "Vous avez découvert 10 lieux uniques.",
            de: "Sie haben 10 einzigartige Orte entdeckt.",
            es: "Has descubierto 10 lugares únicos."
        },
        icon: "🧭",
        requirement: "any",
        threshold: 10
    },
    {
        type: "gourmet",
        name: {
            en: "Gourmet",
            it: "Gourmet",
            fr: "Gourmet",
            de: "Feinschmecker",
            es: "Gourmet"
        },
        description: {
            en: "Tasted food at 3 local restaurants.",
            it: "Hai provato 3 ristoranti locali.",
            fr: "Vous avez goûté à 3 restaurants locaux.",
            de: "Sie haben in 3 lokalen Restaurants gegessen.",
            es: "Has probado 3 restaurantes locales."
        },
        icon: "🍝",
        requirement: "restaurant",
        threshold: 3
    },
    {
        type: "historian",
        name: {
            en: "Historian",
            it: "Storico",
            fr: "Historien",
            de: "Historiker",
            es: "Historiador"
        },
        description: {
            en: "Visited a museum or historical site.",
            it: "Hai visitato un museo o un sito storico.",
            fr: "Vous avez visité un musée ou un site historique.",
            de: "Sie haben ein Museum oder eine historische Stätte besucht.",
            es: "Has visitado un museo o sitio histórico."
        },
        icon: "📜",
        requirement: "museum",
        threshold: 1
    }
];
