import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { withApiHandler } from "@/lib/api-handler";

const MAX_LABEL_LENGTH = 200;
const MAX_METADATA_BYTES = 4 * 1024;
const ALLOWED_EVENT_TYPES = new Set([
  "page_view",
  "chat_intent",
  "partner_registration_click",
  "merchant_subscription_click",
  "check_in",
  "postcard_share",
  "partner_view",
  "experience_view",
]);

export const POST = withApiHandler(
  "analytics.track.POST",
  async (req: NextRequest) => {
    const body = await req.json();
    const { event_type, category, label, session_id, metadata } = body as {
      event_type?: string;
      category?: string;
      label?: string;
      session_id?: string;
      metadata?: unknown;
    };

    if (!event_type || !ALLOWED_EVENT_TYPES.has(event_type)) {
      return NextResponse.json(
        { error: "Invalid event_type" },
        { status: 400 },
      );
    }

    const safeLabel =
      typeof label === "string" ? label.slice(0, MAX_LABEL_LENGTH) : null;
    const metaJson = metadata ? JSON.stringify(metadata) : null;
    if (metaJson && Buffer.byteLength(metaJson, "utf8") > MAX_METADATA_BYTES) {
      return NextResponse.json(
        { error: "Metadata too large" },
        { status: 413 },
      );
    }

    const supabase = createAdminClient();
    const { error } = await supabase.from("analytics_events").insert({
      event_type,
      category: category?.slice(0, 100),
      label: safeLabel,
      session_id: session_id?.slice(0, 100),
      metadata: metaJson ? JSON.parse(metaJson) : null,
    });

    if (error) throw error;
    return NextResponse.json({ success: true });
  },
);
