import { checkQuota, logAIUsage, LIMITS, AI_COSTS } from '../quotas';

// Mock Supabase client
jest.mock('../supabase', () => ({
    createAdminClient: () => ({
        from: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
                gte: jest.fn().mockReturnValue({
                    data: [],
                    count: 0
                }),
                eq: jest.fn().mockReturnValue({
                    gte: jest.fn().mockResolvedValue({ count: 0 })
                })
            }),
            insert: jest.fn().mockResolvedValue({ error: null })
        }),
        rpc: jest.fn().mockResolvedValue({ data: 0 })
    })
}));

describe('Quotas Module', () => {
    describe('LIMITS configuration', () => {
        it('should have defined guest daily limit', () => {
            expect(LIMITS.guest_daily).toBeDefined();
            expect(typeof LIMITS.guest_daily).toBe('number');
            expect(LIMITS.guest_daily).toBeGreaterThan(0);
        });

        it('should have defined global daily budget', () => {
            expect(LIMITS.global_daily_budget).toBeDefined();
            expect(typeof LIMITS.global_daily_budget).toBe('number');
            expect(LIMITS.global_daily_budget).toBeGreaterThan(0);
        });
    });

    describe('AI_COSTS configuration', () => {
        it('should have costs for all AI services', () => {
            expect(AI_COSTS.chat_completion).toBeDefined();
            expect(AI_COSTS.embedding).toBeDefined();
            expect(AI_COSTS.tts).toBeDefined();
            expect(AI_COSTS.vision).toBeDefined();
            expect(AI_COSTS.perplexity).toBeDefined();
        });

        it('should have positive cost values', () => {
            Object.values(AI_COSTS).forEach(cost => {
                expect(cost).toBeGreaterThan(0);
            });
        });
    });

    describe('checkQuota', () => {
        it('should allow requests when under limit', async () => {
            const result = await checkQuota('test-user-123');
            expect(result.allowed).toBe(true);
        });

        it('should return an object with allowed property', async () => {
            const result = await checkQuota('new-user');
            expect(result).toHaveProperty('allowed');
            expect(typeof result.allowed).toBe('boolean');
        });
    });

    describe('logAIUsage', () => {
        it('should not throw when logging usage', async () => {
            await expect(
                logAIUsage({
                    identifier: 'test-id',
                    serviceType: 'openai_chat',
                    inputTokens: 100,
                    outputTokens: 50
                })
            ).resolves.not.toThrow();
        });
    });
});
