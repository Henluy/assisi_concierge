import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireAuth } from "@/lib/api-auth";
import { withApiHandler, ApiError } from "@/lib/api-handler";

const ALLOWED_ROLES = new Set(["user", "assistant", "system"]);
const MAX_CONTENT_LENGTH = 8000;

async function assertOwnsSession(
  sessionId: string,
  userId: string,
): Promise<void> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("chat_sessions")
    .select("user_id")
    .eq("id", sessionId)
    .maybeSingle();
  if (error) throw error;
  if (!data || data.user_id !== userId) {
    throw new ApiError(403, "Forbidden");
  }
}

export const GET = withApiHandler(
  "user.chats.messages.GET",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId)
      return NextResponse.json(
        { error: "SessionId required" },
        { status: 400 },
      );

    await assertOwnsSession(sessionId, auth.user.id);

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true })
      .limit(500);

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  },
);

export const POST = withApiHandler(
  "user.chats.messages.POST",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const { sessionId, role, content } = body as {
      sessionId?: string;
      role?: string;
      content?: string;
    };

    if (!sessionId || !role || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }
    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    if (content.length > MAX_CONTENT_LENGTH) {
      return NextResponse.json({ error: "Content too long" }, { status: 413 });
    }

    await assertOwnsSession(sessionId, auth.user.id);

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("chat_messages")
      .insert({ session_id: sessionId, role, content })
      .select()
      .single();

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase
      .from("chat_sessions")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", sessionId);

    return NextResponse.json(data);
  },
);
