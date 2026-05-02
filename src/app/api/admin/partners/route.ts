import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { requireSuperAdmin } from "@/lib/api-auth";
import { withApiHandler } from "@/lib/api-handler";
import { logger } from "@/lib/logger";

export const GET = withApiHandler("admin.partners.GET", async () => {
  const auth = await requireSuperAdmin();
  if (!auth.ok) return auth.response;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("partners")
    .select(
      "id, business_name, email, phone, business_type, address, website, status, created_at, updated_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return NextResponse.json(data);
});

export const PATCH = withApiHandler(
  "admin.partners.PATCH",
  async (req: NextRequest) => {
    const auth = await requireSuperAdmin();
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const { id, status } = body as { id?: string; status?: string };

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing id or status" },
        { status: 400 },
      );
    }
    if (!["pending", "approved", "rejected"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const supabase = createAdminClient();

    if (status === "approved") {
      const { error: authError } = await supabase.auth.admin.updateUserById(
        id,
        {
          user_metadata: { status: "approved" },
        },
      );
      if (authError) {
        logger.error("admin.partners", "auth metadata update failed", {
          partnerId: id,
          error: authError.message,
        });
      }
    }

    const { error } = await supabase
      .from("partners")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ ok: true });
  },
);
