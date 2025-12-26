import { IntentHandler, ConciergeContext, ConciergeResponse } from '../types';
import { createAdminClient } from '@/lib/supabase';
import { TRANSLATIONS } from '@/lib/i18n';

interface Experience {
    id?: string;
    title: string;
    price: number;
    category: string;
}

export class ExperienceHandler implements IntentHandler {
    private keywords = ['faire', 'do', 'activit', 'experience'];

    canHandle(text: string): boolean {
        const lower = text.toLowerCase();
        return this.keywords.some(k => lower.includes(k));
    }

    async handle(context: ConciergeContext): Promise<ConciergeResponse> {
        const { language } = context;
        // const langLabels = TRANSLATIONS[language]; // Original code didn't use i18n key for experience title fully, fixed here?
        // Actually original used `lang.restaurants` key wrong in logs maybe? No, it hardcoded "Expériences recommandées".
        // Let's use the i18n key if available, or fallback.
        const title = TRANSLATIONS[language].experiences || "Recommended Experiences";

        let experiences: Experience[] = [];
        const supabase = createAdminClient();
        if (supabase) {
            const { data } = await supabase.from('experiences').select('*').limit(3);
            if (data) experiences = data;
        }

        if (experiences.length === 0) {
            experiences = [
                { title: 'Dégustation de Vins Ombriens', price: 35, category: 'food' },
                { title: 'Atelier Mosaïque Médiévale', price: 50, category: 'art' },
                { title: 'Visite "Assise Secrète"', price: 20, category: 'tour' }
            ];
        }

        let response = `🎟️ *${title} :*\n\n`;
        experiences.forEach(ex => {
            response += `• *${ex.title}* (${ex.price}€)\n`;
            response += `  👉 [Réserver](https://assisi.ai/book/${ex.id || 'generic'})\n\n`;
        });

        return { intent: 'experience', text: response };
    }
}
