import { NextRequest, NextResponse } from "next/server";
import { ConciergeService } from "@/services/concierge";
import { logUsage } from "@/lib/quota-service";
import { requireAuth, getClientIp } from "@/lib/api-auth";
import { withApiHandler, rateLimit } from "@/lib/api-handler";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MESSAGE_LENGTH = 2000;
const RATE_LIMIT_PER_PRINCIPAL = 60; // per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

export const POST = withApiHandler("chat.POST", async (req: NextRequest) => {
  const auth = await requireAuth();
  const principalId = auth.ok
    ? `user:${auth.user.id}`
    : `ip:${getClientIp(req)}`;

  if (!rateLimit(principalId, RATE_LIMIT_PER_PRINCIPAL, RATE_LIMIT_WINDOW_MS)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json();
  const { message, language = "fr" } = body as {
    message?: string;
    language?: string;
  };

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Message too long" }, { status: 413 });
  }

  const response = await ConciergeService.processRequest(
    message,
    principalId,
    language,
  );
  await logUsage({ userId: principalId, serviceType: "openai_chat" });

  let audioBase64: string | undefined;
  if (response.audio) {
    audioBase64 = response.audio.toString("base64");
  }

  return NextResponse.json({
    text: response.text,
    intent: response.intent,
    audio: audioBase64,
  });
});
