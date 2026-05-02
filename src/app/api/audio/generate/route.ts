import { NextRequest, NextResponse } from "next/server";
import { generateSpeech, TTS_MAX_CHARS } from "@/lib/openai";
import { logUsage } from "@/lib/quota-service";
import { requireAuth, getClientIp } from "@/lib/api-auth";
import { withApiHandler, rateLimit } from "@/lib/api-handler";

export const runtime = "nodejs";
export const maxDuration = 30;

const RATE_LIMIT_PER_USER = 20; // per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

export const POST = withApiHandler(
  "audio.generate.POST",
  async (req: NextRequest) => {
    const auth = await requireAuth();
    const principalId = auth.ok
      ? `user:${auth.user.id}`
      : `ip:${getClientIp(req)}`;

    if (!rateLimit(principalId, RATE_LIMIT_PER_USER, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const { text } = body as { text?: string };

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }
    if (text.length > TTS_MAX_CHARS) {
      return NextResponse.json(
        { error: `Text too long (max ${TTS_MAX_CHARS} chars)` },
        { status: 413 },
      );
    }

    const audioBuffer = await generateSpeech(text);
    await logUsage({ userId: principalId, serviceType: "tts" });

    if (!audioBuffer) {
      return NextResponse.json(
        { error: "Failed to generate audio" },
        { status: 500 },
      );
    }

    return new NextResponse(new Uint8Array(audioBuffer), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length.toString(),
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  },
);
