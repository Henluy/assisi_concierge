import { createAdminClient } from '@/lib/supabase';
import { IntentDispatcher } from '@/services/concierge/IntentDispatcher';
import { ConciergeContext, ConciergeResponse } from '@/services/concierge/types';
import { Language, TRANSLATIONS } from '@/lib/i18n';

// Helper to get labels safely
// Removed unused getLabels helper

export class ConciergeService {
    private static dispatcher = new IntentDispatcher();

    static async processRequest(text: string, chatId: string, language: string = 'fr'): Promise<ConciergeResponse> {
        // 1. Quota Check
        const { checkQuota } = await import('@/lib/quotas');
        const quota = await checkQuota(chatId);

        if (!quota.allowed) {
            return {
                intent: 'error',
                text: quota.message || "Limit reached."
            };
        }

        // Normalize language
        const validLang = (TRANSLATIONS[language as Language] ? language : 'fr') as Language;

        const context: ConciergeContext = {
            text,
            chatId,
            language: validLang
        };

        // Use LLM-based intent classification (async)
        const handler = await this.dispatcher.getHandlerAsync(text);
        const result = await handler.handle(context);

        // Track Intent (Fire & Forget)
        const supabase = createAdminClient();
        if (supabase) {
            supabase.from('analytics_events').insert({
                event_type: 'chat_intent',
                category: 'ai_concierge',
                label: result.intent, // Use the intent returned by the handler
                metadata: { text, language: validLang }
            }).then(({ error }) => {
                if (error) console.error('Analytics tracking error:', error);
            });
        }

        return result;
    }
}
