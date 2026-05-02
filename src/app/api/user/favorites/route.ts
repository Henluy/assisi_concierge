import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireAuth } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler("user.favorites.GET", async () => {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("user_favorites")
    .select("id, item_id, item_type, item_name, metadata, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
});

export const POST = withApiHandler(
  "user.favorites.POST",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const { itemId, itemType, itemName, metadata } = body as {
      itemId?: string;
      itemType?: string;
      itemName?: string;
      metadata?: unknown;
    };

    if (!itemId || !itemType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("user_favorites")
      .upsert(
        {
          user_id: auth.user.id,
          item_id: itemId,
          item_type: itemType,
          item_name: itemName,
          metadata,
        },
        { onConflict: "user_id,item_id" },
      )
      .select();

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data?.[0]);
  },
);

export const DELETE = withApiHandler(
  "user.favorites.DELETE",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId");
    if (!itemId)
      return NextResponse.json({ error: "Missing itemId" }, { status: 400 });

    const supabase = createAdminClient();
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("user_id", auth.user.id)
      .eq("item_id", itemId);

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  },
);
