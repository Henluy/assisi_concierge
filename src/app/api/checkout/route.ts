import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase";
import { withApiHandler } from "@/lib/api-handler";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://assisi-concierge.vercel.app";

export const POST = withApiHandler(
  "checkout.POST",
  async (req: NextRequest) => {
    const body = await req.json();
    const { experienceId } = body as { experienceId?: string };

    if (!experienceId || typeof experienceId !== "string") {
      return NextResponse.json(
        { error: "experienceId required" },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();
    const { data: experience, error } = await supabase
      .from("experiences")
      .select("id, title, price, merchant_id")
      .eq("id", experienceId)
      .maybeSingle();

    if (error || !experience) {
      return NextResponse.json(
        { error: "Experience not found" },
        { status: 404 },
      );
    }

    const checkoutUrl = await createCheckoutSession({
      experienceId: experience.id,
      experienceName: experience.title,
      priceInCents: Math.round(experience.price * 100),
      merchantId: experience.merchant_id || "default",
      successUrl: `${BASE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${BASE_URL}/chat`,
    });

    if (!checkoutUrl) {
      return NextResponse.json(
        { error: "Failed to create checkout" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: checkoutUrl });
  },
);
