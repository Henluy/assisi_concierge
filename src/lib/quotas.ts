import { createAdminClient } from './supabase';

export type AIServiceType = 'openai_chat' | 'perplexity' | 'tts' | 'vision';

export const LIMITS = {
    guest_daily: 10,
    global_daily_budget: 5.0, // USD
} as const;

export const AI_COSTS = {
    openai_chat: 0.00015 / 1000, // Approximate for gpt-4o-mini
    chat_completion: 0.00015 / 1000, // Alias
    perplexity: 0.005, // Per request approx
    tts: 0.015 / 1000, // Per 1000 characters
    vision: 0.002, // Per image
    embedding: 0.0001 / 1000, // Per token
};

export async function checkQuota(identifier: string): Promise<{ allowed: boolean; message?: string }> {
    const supabase = createAdminClient();

    // 1. Global Budget Check
    const { data: totalCost } = await supabase
        .rpc('get_daily_ai_cost'); // We'll need to define this function or use summary query

    // Fallback if RPC not ready
    const today = new Date().toISOString().split('T')[0];
    const { data: globalUsage } = await supabase
        .from('ai_usage_logs')
        .select('estimated_cost')
        .gte('created_at', today);

    const totalToday = globalUsage?.reduce((acc, log) => acc + (Number(log.estimated_cost) || 0), 0) || 0;

    if (totalToday >= LIMITS.global_daily_budget) {
        return {
            allowed: false,
            message: "Project budget reached. AI services temporarily paused."
        };
    }

    // 2. Individual Guest Check (if not a registered admin)
    // For simplicity, we limit by identifier (chat_id)
    const { count } = await supabase
        .from('ai_usage_logs')
        .select('*', { count: 'exact', head: true })
        .eq('identifier', identifier)
        .gte('created_at', today);

    if (count !== null && count >= LIMITS.guest_daily) {
        return {
            allowed: false,
            message: "Hai raggiunto il limite giornaliero gratuito. Torna domani per continuare la conversazione! 🏛️✨"
        };
    }

    return { allowed: true };
}

export async function logAIUsage(params: {
    identifier: string;
    serviceType: AIServiceType;
    modelName?: string;
    inputTokens?: number;
    outputTokens?: number;
    details?: string;
}) {
    const supabase = createAdminClient();

    let estimatedCost = 0;
    if (params.serviceType === 'perplexity') estimatedCost = AI_COSTS.perplexity;
    else if (params.serviceType === 'vision') estimatedCost = AI_COSTS.vision;
    else estimatedCost = (params.inputTokens || 0) * AI_COSTS.openai_chat + (params.outputTokens || 0) * AI_COSTS.openai_chat;

    await supabase.from('ai_usage_logs').insert({
        identifier: params.identifier,
        service_type: params.serviceType,
        model_name: params.modelName,
        input_tokens: params.inputTokens || 0,
        output_tokens: params.outputTokens || 0,
        estimated_cost: estimatedCost
    });
}
