import { createAdminClient } from "./supabase";

/**
 * Unified Quota Service
 * Combines global budget checks and per-user daily limits.
 */

export type AIServiceType =
  | "openai_chat"
  | "perplexity"
  | "tts"
  | "vision"
  | "experience"
  | "audio_guide";

export const LIMITS = {
  free_daily: 5,
  global_daily_budget: 5.0, // USD
} as const;

export const AI_COSTS = {
  openai_chat: 0.00015 / 1000,
  perplexity: 0.005,
  tts: 0.015 / 1000,
  vision: 0.002,
  embedding: 0.0001 / 1000,
};

export async function checkQuota(
  userIdOrIp: string,
): Promise<{ allowed: boolean; message: string; plan: "free" | "premium" }> {
  const supabase = createAdminClient();
  if (!supabase) return { allowed: true, message: "", plan: "free" };

  const today = new Date().toISOString().split("T")[0];

  // 1. Global Budget Check
  const { data: globalUsage } = await supabase
    .from("ai_usage_logs")
    .select("estimated_cost")
    .gte("created_at", today);

  const totalToday =
    globalUsage?.reduce(
      (acc, log) => acc + (Number(log.estimated_cost) || 0),
      0,
    ) || 0;

  if (totalToday >= LIMITS.global_daily_budget) {
    return {
      allowed: false,
      message: "Project budget reached. AI services temporarily paused.",
      plan: "free",
    };
  }

  // 2. User/Profile Check
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userIdOrIp)
    .single();

  if (error && error.code === "PGRST116") {
    // Create profile if it doesn't exist
    const { data: newProfile } = await supabase
      .from("profiles")
      .insert({ user_id: userIdOrIp })
      .select()
      .single();

    return { allowed: true, message: "", plan: "free" };
  }

  if (profile?.plan === "premium") {
    return { allowed: true, message: "", plan: "premium" };
  }

  // Check if reset is needed
  const lastDate = profile?.last_request_date
    ? new Date(profile.last_request_date).toISOString().split("T")[0]
    : "";
  let currentCount = profile?.daily_requests_count || 0;

  if (lastDate !== today) {
    currentCount = 0;
  }

  if (currentCount >= LIMITS.free_daily) {
    return {
      allowed: false,
      message:
        "🚫 Limite quotidienne atteinte (5/5). Passez au plan Premium ou revenez demain ! 🏛️✨",
      plan: "free",
    };
  }

  return { allowed: true, message: "", plan: "free" };
}

export async function logUsage(params: {
  userId: string;
  serviceType: AIServiceType;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: number;
}) {
  const supabase = createAdminClient();
  if (!supabase) return;

  let cost = params.estimatedCost || 0;
  if (!cost) {
    if (params.serviceType === "perplexity") cost = AI_COSTS.perplexity;
    else if (params.serviceType === "vision") cost = AI_COSTS.vision;
    else
      cost =
        ((params.inputTokens || 0) + (params.outputTokens || 0)) *
        AI_COSTS.openai_chat;
  }

  // 1. Log AI usage
  await supabase.from("ai_usage_logs").insert({
    identifier: params.userId,
    service_type: params.serviceType,
    input_tokens: params.inputTokens || 0,
    output_tokens: params.outputTokens || 0,
    estimated_cost: cost,
  });

  // 2. Increment profile count
  const { data: profile } = await supabase
    .from("profiles")
    .select("daily_requests_count, last_request_date")
    .eq("user_id", params.userId)
    .single();

  if (profile) {
    const today = new Date().toISOString().split("T")[0];
    const lastDate = new Date(profile.last_request_date)
      .toISOString()
      .split("T")[0];
    const newCount = lastDate === today ? profile.daily_requests_count + 1 : 1;

    await supabase
      .from("profiles")
      .update({
        daily_requests_count: newCount,
        last_request_date: new Date().toISOString(),
      })
      .eq("user_id", params.userId);
  }
}
