import { IntentHandler, ConciergeContext, ConciergeResponse } from '../types';
import { getCurrentWeather } from '@/lib/weather';
import { predictCrowdLevel } from '@/lib/prediction';
import { TRANSLATIONS } from '@/lib/i18n';

export class CrowdPredictionHandler implements IntentHandler {
    private keywords = ['monde', 'crowd', 'wait', 'attente', 'gente', 'folla', 'affollamento'];

    canHandle(text: string): boolean {
        const lower = text.toLowerCase();
        return this.keywords.some(k => lower.includes(k));
    }

    async handle(context: ConciergeContext): Promise<ConciergeResponse> {
        const { language } = context;
        const langLabels = TRANSLATIONS[language];

        // Fetch Real Weather from Open-Meteo (Free)
        const weatherData = await getCurrentWeather();

        // Fallback defaults if API fails
        const simulatedWeather = weatherData ? weatherData.condition : 'Cloudy';
        const temp = weatherData ? weatherData.temperature : 20;

        const weatherEmoji = simulatedWeather === 'Sunny' ? '☀️' : simulatedWeather === 'Rainy' ? '🌧️' : '☁️';
        const prediction = predictCrowdLevel(new Date(), simulatedWeather as "Sunny" | "Cloudy" | "Rainy");
        const emoji = prediction.level === 'Low' ? '🟢' : prediction.level === 'Moderate' ? '🟡' : '🔴';

        let response = `⏳ **${langLabels.crowd}**\n\n`;
        response += `Météo : ${simulatedWeather} ${weatherEmoji} (${temp}°C)\n`;
        response += `${emoji} ${langLabels.level}: **${prediction.level}**\n`;
        response += `⏱️ ${langLabels.wait}: **${prediction.waitMinutes} min**\n`;
        response += `ℹ️ ${langLabels.reason}: ${prediction.reason}\n`;

        return { intent: 'crowd', text: response };
    }
}
