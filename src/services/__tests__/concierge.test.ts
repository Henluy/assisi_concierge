import { ConciergeService } from '../concierge';
import { IntentDispatcher } from '../concierge/IntentDispatcher';

// Mock dependencies
jest.mock('@/lib/supabase', () => ({
    createAdminClient: jest.fn().mockReturnValue({
        from: jest.fn().mockReturnThis(),
        insert: jest.fn().mockResolvedValue({ error: null }),
        select: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({ data: [] }),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: null })
    })
}));
jest.mock('@/lib/openai', () => ({
    getChatMessage: jest.fn().mockResolvedValue('Mocked AI Response'),
    generateSpeech: jest.fn().mockResolvedValue(Buffer.from('audio')),
}));

jest.mock('@/lib/google-places', () => ({
    searchPlaces: jest.fn().mockResolvedValue([{ name: 'Test Pizza', place_id: '123', type: 'restaurant' }]),
}));

jest.mock('@/lib/embeddings', () => ({
    searchKnowledge: jest.fn().mockResolvedValue([]),
}));

jest.mock('@/lib/perplexity', () => ({
    searchWebRealtime: jest.fn().mockResolvedValue(null),
}));

jest.mock('@/lib/weather', () => ({
    getCurrentWeather: jest.fn().mockResolvedValue({ condition: 'Sunny', temperature: 25 }),
    getWeatherForecast: jest.fn().mockResolvedValue(null),
}));

describe('Concierge Refactoring Tests', () => {

    describe('IntentDispatcher', () => {
        const dispatcher = new IntentDispatcher();

        test('should select AudioGuideHandler for "audio guide"', () => {
            const handler = dispatcher.getHandler('I want an audio guide');
            expect(handler.constructor.name).toBe('AudioGuideHandler');
        });

        test('should select RestaurantHandler for "mangiare"', () => {
            const handler = dispatcher.getHandler('Dove mangiare?');
            expect(handler.constructor.name).toBe('RestaurantHandler');
        });

        test('should select CrowdPredictionHandler for "affollamento"', () => {
            const handler = dispatcher.getHandler('C\'è folla oggi?');
            expect(handler.constructor.name).toBe('CrowdPredictionHandler');
        });

        test('should select RealtimeSearchHandler for unknown intent', () => {
            const handler = dispatcher.getHandler('Who is Saint Francis?');
            expect(handler.constructor.name).toBe('RealtimeSearchHandler');
        });
    });

    describe('ConciergeService Integration', () => {
        test('should process request and return structured response', async () => {
            const response = await ConciergeService.processRequest('Dove mangiare?', '123', 'it');
            expect(response).toBeDefined();
            expect(response.intent).toBe('restaurant');
            expect(response.text).toContain('Test Pizza');
        });

        test('should handle fallback flow', async () => {
            const response = await ConciergeService.processRequest('Tell me a story', '123', 'en');
            expect(response.intent).toBe('chat'); // RealtimeSearchHandler fallback returns 'chat' or 'search_realtime'
        });
    });

});
