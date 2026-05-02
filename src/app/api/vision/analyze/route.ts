import { NextRequest, NextResponse } from "next/server";
import { analyzeImage, validateImageUrl } from "@/lib/openai";
import { logUsage } from "@/lib/quota-service";
import { requireAuth, getClientIp } from "@/lib/api-auth";
import { withApiHandler, rateLimit } from "@/lib/api-handler";

export const runtime = "nodejs";
export const maxDuration = 30;

const RATE_LIMIT_PER_USER = 30; // per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

export const POST = withApiHandler(
  "vision.analyze.POST",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    const principalId = auth.ok
      ? `user:${auth.user.id}`
      : `ip:${getClientIp(req)}`;

    if (!rateLimit(principalId, RATE_LIMIT_PER_USER, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const { imageUrl } = body as { imageUrl?: string };

    if (!imageUrl || typeof imageUrl !== "string") {
      return NextResponse.json({ error: "Missing imageUrl" }, { status: 400 });
    }

    const validation = await validateImageUrl(imageUrl);
    if (!validation.ok) {
      return NextResponse.json(
        { error: "Image URL not allowed", reason: validation.reason },
        { status: 400 },
      );
    }

    const analysis = await analyzeImage(imageUrl);
    await logUsage({ userId: principalId, serviceType: "vision" });

    return NextResponse.json({ analysis });
  },
);
