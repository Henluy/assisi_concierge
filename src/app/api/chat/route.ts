import { NextRequest, NextResponse } from "next/server";
import { ConciergeService } from "@/services/concierge";
import { IntentDispatcher } from "@/services/concierge/IntentDispatcher";
import { streamChatMessage } from "@/lib/openai";
import { logUsage } from "@/lib/quota-service";
import { requireAuth, getClientIp } from "@/lib/api-auth";
import { withApiHandler, rateLimit } from "@/lib/api-handler";
import { isLanguage, DEFAULT_LANGUAGE, type Language } from "@/lib/i18n";
import type { ConciergeContext } from "@/services/concierge/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MESSAGE_LENGTH = 2000;
const RATE_LIMIT_PER_PRINCIPAL = 60; // per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

const dispatcher = new IntentDispatcher();

export const POST = withApiHandler("chat.POST", async (req: NextRequest) => {
  const auth = await requireAuth();
  const principalId = auth.ok
    ? `user:${auth.user.id}`
    : `ip:${getClientIp(req)}`;

  if (!rateLimit(principalId, RATE_LIMIT_PER_PRINCIPAL, RATE_LIMIT_WINDOW_MS)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await req.json();
  const { message, language: rawLang } = body as {
    message?: string;
    language?: string;
  };

  if (!message || typeof message !== "string") {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Message too long" }, { status: 413 });
  }

  const language: Language = isLanguage(rawLang) ? rawLang : DEFAULT_LANGUAGE;

  const handler = await dispatcher.getHandlerAsync(message);
  const conciergeContext: ConciergeContext = {
    text: message,
    chatId: principalId,
    language,
  };

  // ===== Streaming path =====
  // Only RealtimeSearchHandler exposes handleStreaming today. Other handlers
  // (Restaurant, Experience, Crowd, Audio guide) return structured strings or
  // a TTS buffer and are returned as JSON immediately.
  if (handler.handleStreaming) {
    const prepared = await handler.handleStreaming(conciergeContext);

    // Inline text path: no LLM call (Perplexity already produced the answer).
    if (prepared.inlineText) {
      await logUsage({ userId: principalId, serviceType: "openai_chat" });
      return new Response(prepared.inlineText, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Intent": prepared.intent,
          "Cache-Control": "no-store",
        },
      });
    }

    const result = streamChatMessage(
      message,
      prepared.context,
      prepared.systemPrompt,
    );

    // Best-effort usage log when the stream completes.
    result.usage
      .then(() => logUsage({ userId: principalId, serviceType: "openai_chat" }))
      .catch(() => undefined);

    const suffix = prepared.suffix || "";

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of result.textStream) {
            controller.enqueue(encoder.encode(chunk));
          }
          if (suffix) controller.enqueue(encoder.encode(suffix));
        } catch (error) {
          controller.enqueue(
            encoder.encode(
              "\n\n_Désolé, une erreur est survenue pendant la réponse._",
            ),
          );
          const Sentry = await import("@sentry/nextjs");
          Sentry.captureException(error, { tags: { route: "chat.stream" } });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Intent": prepared.intent,
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
      },
    });
  }

  // ===== Non-streaming path =====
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
