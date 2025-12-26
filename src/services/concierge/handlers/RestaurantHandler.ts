import { IntentHandler, ConciergeContext, ConciergeResponse } from '../types';
import { searchPlaces } from '@/lib/google-places';
import { getMonetizedLink } from '@/lib/monetization';
import { TRANSLATIONS } from '@/lib/i18n';
import places from '@/data/places.json';
// tripadvisor import is dynamic in original code to avoid loops/env issues

export class RestaurantHandler implements IntentHandler {
    private keywords = ['mangiare', 'eat', 'manger'];

    canHandle(text: string): boolean {
        const lower = text.toLowerCase();
        return this.keywords.some(k => lower.includes(k));
    }

    async handle(context: ConciergeContext): Promise<ConciergeResponse> {
        const { language } = context;
        const langLabels = TRANSLATIONS[language];

        const liveData = await searchPlaces('restaurant');
        const dataToUse = (liveData && liveData.length > 0) ? liveData : places.filter(p => p.type === 'restaurant').slice(0, 3);

        let response = `🍽 *${langLabels.restaurants}:*\n\n`;

        // Import TripAdvisor Dynamically
        const { getTripAdvisorData } = await import('@/lib/tripadvisor');

        for (const r of dataToUse) {
            let monetization = r.monetization;
            if (!monetization) {
                const { url, is_affiliate, is_sponsored } = await getMonetizedLink({
                    place_id: r.place_id,
                    name: r.name,
                    types: [r.type]
                });
                monetization = { url, is_affiliate, is_sponsored };
            }

            let taString = "";
            if (process.env.TRIPADVISOR_API_KEY) {
                try {
                    const taData = await getTripAdvisorData(r.name, 'restaurants');
                    if (taData) {
                        taString = `\n   🟢 TripAdvisor: ${taData.rating}/5 (${taData.num_reviews} avis)`;
                        if (taData.ranking_data) {
                            taString += ` - ${taData.ranking_data.ranking_string}`;
                        }
                    }
                } catch (e) {
                    console.error("TripAdvisor Fetch Fail", e);
                }
            }

            const badge = monetization.is_sponsored ? '🏆 ' : '';
            response += `• ${badge}*${r.name}* (⭐${r.rating || 'N/A'})${taString}\n`;
            if (monetization.url) {
                response += `  👉 [Réserver](${monetization.url})\n\n`;
            } else {
                response += `\n`;
            }
        }
        return { intent: 'restaurant', text: response };
    }
}
