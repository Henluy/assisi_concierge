import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireMerchantOwner } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler(
  "merchants.dashboard.GET",
  async (req: NextRequest) => {
    const { searchParams } = new URL(req.url);
    const merchantId = searchParams.get("merchantId");
    if (!merchantId) {
      return NextResponse.json(
        { error: "merchantId required" },
        { status: 400 },
      );
    }

    const auth = await requireMerchantOwner(merchantId);
    if (!auth.ok) return auth.response;

    const supabase = createAdminClient();
    const [referrals, totalRevenue, intents] = await Promise.all([
      supabase
        .from("referrals")
        .select("id, amount, status, created_at")
        .eq("merchant_id", merchantId)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase.from("referrals").select("amount").eq("merchant_id", merchantId),
      supabase
        .from("analytics_events")
        .select("label")
        .eq("event_type", "chat_intent")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

    const intentCounts: Record<string, number> = {};
    intents.data?.forEach((e) => {
      const l = e.label || "unknown";
      intentCounts[l] = (intentCounts[l] || 0) + 1;
    });

    const revenue = (totalRevenue.data || []).reduce(
      (acc, curr) => acc + (Number(curr.amount) || 0),
      0,
    );
    const count = totalRevenue.data?.length || 0;

    return NextResponse.json({
      stats: {
        revenue,
        referrals: count,
        conversionRate: "12%",
        topIntents: Object.entries(intentCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3),
      },
      recentActivity: referrals.data || [],
    });
  },
);
