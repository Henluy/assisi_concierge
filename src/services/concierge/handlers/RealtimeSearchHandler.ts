import { IntentHandler, ConciergeContext, ConciergeResponse } from '../types';
import { searchKnowledge } from '@/lib/embeddings';
import { searchWebRealtime } from '@/lib/perplexity';
import { getChatMessage } from '@/lib/openai';
import { generateTrackingLink } from '@/lib/commission';
import { getWeatherForecast } from '@/lib/weather';

export class RealtimeSearchHandler implements IntentHandler {
    private bookingKeywords = ['book', 'reserv', 'ticket', 'cost', 'price', 'visit', 'hotel', 'dormir', 'prenot', 'compra', 'bigliett', 'tour', 'guida', 'acheter', 'billet', 'visite'];

    canHandle(_text: string): boolean {
        // This is the fallback handler, so it handles everything else
        return true;
    }

    async handle(context: ConciergeContext): Promise<ConciergeResponse> {
        const { language, chatId } = context;
        const text = context.text;
        const lowerText = text.toLowerCase();
        const shouldShowBooking = this.bookingKeywords.some(k => lowerText.includes(k));

        let weatherContext = "";
        if (lowerText.includes('meteo') || lowerText.includes('weather') || lowerText.includes('temps') || lowerText.includes('clima')) {
            try {
                const forecast = await getWeatherForecast();
                if (forecast && forecast.daily) {
                    const today = forecast.daily.time[0];
                    const todayMax = forecast.daily.temperature_2m_max[0];
                    const todayMin = forecast.daily.temperature_2m_min[0];
                    const tomorrow = forecast.daily.time[1];
                    const tomorrowMax = forecast.daily.temperature_2m_max[1];
                    const tomorrowMin = forecast.daily.temperature_2m_min[1];

                    weatherContext = `\nREAL WEATHER DATA (Open-Meteo):\n- Today (${today}): Max ${todayMax}°C, Min ${todayMin}°C.\n- Tomorrow (${tomorrow}): Max ${tomorrowMax}°C, Min ${tomorrowMin}°C.\n(Use this data to answer weather questions. Do not hallucinate.)\n`;
                }
            } catch (e) {
                console.error("Weather injection failed", e);
            }
        }

        const knowledge = await searchKnowledge(text);
        let contextData = weatherContext;

        if ((knowledge && knowledge.length > 0) || weatherContext !== "") {
            if (knowledge) {
                contextData += "\n" + knowledge.map((k: { content: string }) => `- ${k.content}`).join("\n");
            }
        } else {
            console.log("Local Knowledge Empty -> Calling Perplexity...");
            const pplxData = await searchWebRealtime(text, language);

            if (pplxData) {
                const { logAIUsage } = await import('@/lib/quotas');
                await logAIUsage({ identifier: chatId, serviceType: 'perplexity', modelName: 'sonar' });

                const citations = pplxData.citations.map((c: string, i: number) => `[${i + 1}] ${new URL(c).hostname}`).join(', ');
                let textWithSources = `${pplxData.text}\n\n🔍 *Sources:* ${citations}`;

                if (shouldShowBooking) {
                    const trackLink = generateTrackingLink('https://assisi.ai/book', 'generic', chatId);
                    textWithSources += `\n\n🔗 [Book now](${trackLink})`;
                }

                return { intent: 'search_realtime', text: textWithSources };
            }
        }

        const systemPromptOverride = `Tu es le Concierge Officiel d'Assise (Assisi AI Concierge). Réponds en ${language}.
        CONSIGNES DE RÉPONSE :
        - Sois chaleureux, expert et serviable.
        - Utilise les données de Contexte (Météo, Lieux) si elles sont disponibles pour donner des réponses précises.
        - Si on te demande "quoi visiter" ou "que faire", privilégie les monuments historiques et les basiliques célèbres (Basilique St-François, Ste-Claire, etc.).
        - Ne suggère des "Expériences" payantes que si l'utilisateur semble vouloir une activité guidée ou spécifique.
        - Si tu ne connais pas la réponse, suggère de consulter l'office de tourisme local.
        - Utilise des emojis italiens 🇮🇹 et garde un ton élégant.`;

        const gptResponse = await getChatMessage(text, contextData + "\nSystem: " + systemPromptOverride);

        let finalResponse = gptResponse;
        if (shouldShowBooking) {
            const trackLink = generateTrackingLink('https://assisi.ai/book', 'generic', chatId);
            finalResponse += `\n\n🔗 [Book now](${trackLink})`;
        }

        return { intent: 'chat', text: finalResponse };
    }
}
