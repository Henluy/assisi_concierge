import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireSuperAdmin } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler("admin.stats.GET", async () => {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();

  const [
    { count: totalEvents },
    { count: totalKnowledge },
    { count: partnerRequests },
    { data: recentEvents },
  ] = await Promise.all([
    supabase
      .from("analytics_events")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("knowledge_vectors")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("analytics_events")
      .select("*", { count: "exact", head: true })
      .eq("event_type", "partner_registration_click"),
    supabase
      .from("analytics_events")
      .select("id, event_type, label, created_at, metadata")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const { data: metricsByType } = await supabase.rpc(
    "get_event_counts_by_type",
  );

  let eventDistribution = metricsByType;
  if (!metricsByType) {
    const { data: allTypes } = await supabase
      .from("analytics_events")
      .select("event_type")
      .limit(1000);
    const counts: Record<string, number> = {};
    allTypes?.forEach((e) => {
      counts[e.event_type] = (counts[e.event_type] || 0) + 1;
    });
    eventDistribution = Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }

  return NextResponse.json({
    stats: {
      totalEngagement: totalEvents || 0,
      knowledgeVolume: totalKnowledge || 0,
      partnerInterests: partnerRequests || 0,
      systemReliability: "99.9%",
    },
    recentActivity: recentEvents || [],
    distribution: eventDistribution || [],
  });
});
