import { IntentHandler } from './types';
import { AudioGuideHandler } from './handlers/AudioGuideHandler';
import { CrowdPredictionHandler } from './handlers/CrowdPredictionHandler';
import { RestaurantHandler } from './handlers/RestaurantHandler';
import { ExperienceHandler } from './handlers/ExperienceHandler';
import { RealtimeSearchHandler } from './handlers/RealtimeSearchHandler';
import { classifyIntent, classifyIntentFallback, type IntentType } from './IntentClassifier';

/**
 * IntentDispatcher - Routes user messages to appropriate handlers
 * 
 * Now uses LLM-based classification (GPT-4o-mini) for more accurate
 * intent detection with complex user inputs.
 */
export class IntentDispatcher {
    private handlerMap: Map<IntentType, IntentHandler>;
    private fallbackHandler: IntentHandler;

    constructor() {
        this.fallbackHandler = new RealtimeSearchHandler();

        // Map intents to their handlers
        this.handlerMap = new Map([
            ['audio_guide', new AudioGuideHandler()],
            ['crowd_prediction', new CrowdPredictionHandler()],
            ['restaurant', new RestaurantHandler()],
            ['experience', new ExperienceHandler()],
            ['general_search', this.fallbackHandler],
        ]);
    }

    /**
     * Get handler for a given text using LLM classification
     * Falls back to regex-based classification if LLM fails
     */
    async getHandlerAsync(text: string): Promise<IntentHandler> {
        try {
            const intent = await classifyIntent(text);
            return this.handlerMap.get(intent) || this.fallbackHandler;
        } catch (error) {
            console.warn('[IntentDispatcher] LLM failed, using regex fallback');
            const intent = classifyIntentFallback(text);
            return this.handlerMap.get(intent) || this.fallbackHandler;
        }
    }

    /**
     * Synchronous fallback using regex (for backward compatibility)
     * @deprecated Use getHandlerAsync for LLM-based classification
     */
    getHandler(text: string): IntentHandler {
        const intent = classifyIntentFallback(text);
        return this.handlerMap.get(intent) || this.fallbackHandler;
    }
}
