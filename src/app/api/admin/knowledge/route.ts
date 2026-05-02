import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireSuperAdmin } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler(
  "admin.knowledge.GET",
  async (req: NextRequest) => {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");
    const supabase = createAdminClient();

    let request = supabase
      .from("knowledge_vectors")
      .select("id, content, metadata")
      .order("id", { ascending: false });

    if (query) {
      // Cap user-controlled wildcard pattern (no leading-only wildcard explosion)
      const safeQuery = query.replace(/[%_]/g, " ").slice(0, 100);
      request = request.ilike("content", `%${safeQuery}%`);
    }

    const { data, error } = await request.limit(50);
    if (error) throw error;
    return NextResponse.json(data);
  },
);

export const DELETE = withApiHandler(
  "admin.knowledge.DELETE",
  async (req: NextRequest) => {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const supabase = createAdminClient();
    const { error } = await supabase
      .from("knowledge_vectors")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  },
);
