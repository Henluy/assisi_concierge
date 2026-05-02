import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireAuth } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler("user.chats.sessions.GET", async () => {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("chat_sessions")
    .select("id, title, created_at, updated_at")
    .eq("user_id", auth.user.id)
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
});

export const POST = withApiHandler(
  "user.chats.sessions.POST",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const title =
      typeof body?.title === "string"
        ? body.title.slice(0, 200)
        : "Nuova Conversazione";

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({ user_id: auth.user.id, title })
      .select()
      .single();

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  },
);
