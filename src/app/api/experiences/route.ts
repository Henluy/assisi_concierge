import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase";
import { withApiHandler } from "@/lib/api-handler";

export const GET = withApiHandler(
  "experiences.GET",
  async (req: NextRequest) => {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const supabase = createAdminClient();
    let query = supabase
      .from("experiences")
      .select(
        "id, title, description, price, category, merchant_id, merchants(name)",
      )
      .limit(100);

    if (category) {
      query = query.eq("category", category.slice(0, 100));
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(data);
  },
);
