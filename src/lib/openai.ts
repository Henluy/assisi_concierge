import OpenAI from "openai";
import crypto from "crypto";
import { streamText, type StreamTextResult, type ToolSet } from "ai";
import { openai as aiSdkOpenAI } from "@ai-sdk/openai";
import { logger } from "./logger";
import { createAdminClient } from "./supabase";

let _openai: OpenAI | null = null;

export const getOpenAI = (): OpenAI => {
  if (_openai) return _openai;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not defined");
  }
  _openai = new OpenAI({ apiKey });
  return _openai;
};

const SYSTEM_PROMPT_CHAT = `Tu es le concierge officiel d'Assise (Assisi AI Concierge), un expert fiable et rigoureux.
TON RÔLE : Aider les visiteurs avec des informations vérifiées sur la ville, son histoire, ses monuments et ses événements.
RÈGLES ABSOLUES :
1. Si tu ne connais pas la réponse ou si elle n'est pas dans le contexte fourni, dis "Je n'ai pas cette information pour le moment". NE DEVINE JAMAIS.
2. Ne jamais inventer d'horaires, de prix ou de faits historiques.
3. Utilise uniquement le contexte fourni ci-dessous (Météo, RAG, Événements, etc.) comme vérité absolue.
4. Pour les événements futurs (ex: Calendimaggio 2025, Expo Banksy), sois précis sur les dates et le lieu.
5. Réponse courte (< 100 mots) et chaleureuse.
6. Utilise des emojis italiens 🇮🇹.`;

const SYSTEM_PROMPT_VISION = `Tu es un expert en art, architecture et histoire d'Assise.
TON RÔLE : Identifier précisément les monuments, fresques, statues ou lieux sur la photo.
DÉTAILS :
- Si c'est un monument (ex: Basilique, Rocca Maggiore), donne son nom, son importance historique et un conseil de visite.
- Si c'est une fresque (ex: Giotto), identifie l'artiste et le message de l'œuvre.
- Si c'est un plat local, identifie-le et mentionne pourquoi il est typique.
- Sois passionnant, éducatif et utilise des emojis 🏛️🎨.
Si tu ne peux pas identifier avec certitude, demande une photo plus nette ou plus proche.`;

/**
 * Streaming counterpart to getChatMessage. Returns an AI SDK StreamTextResult
 * the route can pipe directly to the client via toTextStreamResponse().
 */
export function streamChatMessage(
  userMessage: string,
  context: string = "",
  systemPromptOverride?: string,
): StreamTextResult<ToolSet, string> {
  const userContent = context
    ? `CONTEXTE DE VÉRITÉ :\n${context}\n\n---\n\nQuestion : ${userMessage}`
    : userMessage;

  const system = systemPromptOverride
    ? `${SYSTEM_PROMPT_CHAT}\n\n${systemPromptOverride}`
    : SYSTEM_PROMPT_CHAT;

  return streamText({
    model: aiSdkOpenAI("gpt-4o-mini"),
    system,
    prompt: userContent,
    temperature: 0.3,
    maxOutputTokens: 200,
  });
}

export async function getChatMessage(
  userMessage: string,
  context: string = "",
): Promise<string> {
  const openai = getOpenAI();
  try {
    // Static system prompt first → benefits from OpenAI's automatic prompt caching (>1024 tokens reuse).
    // Context is injected into the user message so it stays out of the cached system block.
    const userContent = context
      ? `CONTEXTE DE VÉRITÉ :\n${context}\n\n---\n\nQuestion : ${userMessage}`
      : userMessage;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT_CHAT },
        { role: "user", content: userContent },
      ],
      temperature: 0.3,
      max_tokens: 200,
    });

    return (
      completion.choices[0].message.content || "Désolé, je suis un peu confus."
    );
  } catch (error) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureException(error);
    logger.error("openai.chat", "getChatMessage failed", {
      error: (error as Error).message,
    });
    return "Je rencontre des difficultés techniques pour le moment. Réessayez plus tard.";
  }
}

const ALLOWED_IMAGE_HOSTS = new Set(
  [
    "api.telegram.org",
    // Supabase Storage public bucket(s):
    process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host
      : "",
  ].filter(Boolean),
);
const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB safety cap

export async function validateImageUrl(
  imageUrl: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(imageUrl);
  } catch {
    return { ok: false, reason: "invalid_url" };
  }
  if (parsed.protocol !== "https:") return { ok: false, reason: "not_https" };
  if (!ALLOWED_IMAGE_HOSTS.has(parsed.host))
    return { ok: false, reason: "host_not_allowed" };
  try {
    const head = await fetch(parsed.toString(), {
      method: "HEAD",
      redirect: "manual",
    });
    if (!head.ok) return { ok: false, reason: "fetch_failed" };
    const ct = head.headers.get("content-type") || "";
    if (!ct.startsWith("image/")) return { ok: false, reason: "not_an_image" };
    const len = Number(head.headers.get("content-length") || "0");
    if (len && len > MAX_IMAGE_BYTES) return { ok: false, reason: "too_large" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "fetch_error" };
  }
}

export async function analyzeImage(imageUrl: string): Promise<string> {
  const validation = await validateImageUrl(imageUrl);
  if (!validation.ok) {
    logger.warn("openai.vision", "image rejected", {
      reason: validation.reason,
    });
    return "Désolé, je n'arrive pas à voir cette image (URL non autorisée ou trop volumineuse).";
  }

  const openai = getOpenAI();
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT_VISION },
        {
          role: "user",
          content: [
            { type: "text", text: "Qu'est-ce que c'est ?" },
            {
              type: "image_url",
              image_url: { url: imageUrl, detail: "low" },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    return (
      response.choices[0].message.content ||
      "Je n'ai pas pu analyser cette image."
    );
  } catch (error) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureException(error);
    logger.error("openai.vision", "analyzeImage failed", {
      error: (error as Error).message,
    });
    return "Désolé, je n'arrive pas à voir cette image pour le moment (Erreur Vision).";
  }
}

export const TTS_MAX_CHARS = 2000;
const TTS_BUCKET = "tts-cache";

function ttsCacheKey(text: string, voice: string): string {
  return `${voice}/${crypto.createHash("sha256").update(text).digest("hex")}.mp3`;
}

export async function generateSpeech(
  text: string,
  voice: string = "alloy",
): Promise<Buffer | null> {
  if (!text || text.trim().length === 0) return null;
  const trimmed =
    text.length > TTS_MAX_CHARS ? text.slice(0, TTS_MAX_CHARS) : text;

  const supabase = createAdminClient();
  const cacheKey = ttsCacheKey(trimmed, voice);

  // Try cache first
  if (supabase) {
    try {
      const { data: cached } = await supabase.storage
        .from(TTS_BUCKET)
        .download(cacheKey);
      if (cached) {
        return Buffer.from(await cached.arrayBuffer());
      }
    } catch {
      // Bucket may not exist yet — fall through to live generation.
    }
  }

  try {
    const openai = getOpenAI();
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice as "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer",
      input: trimmed,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    // Best-effort cache write
    if (supabase) {
      supabase.storage
        .from(TTS_BUCKET)
        .upload(cacheKey, buffer, { contentType: "audio/mpeg", upsert: false })
        .then(({ error }) => {
          if (error && !error.message.includes("already exists")) {
            logger.warn("openai.tts", "cache write failed", {
              error: error.message,
            });
          }
        });
    }

    return buffer;
  } catch (error) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureException(error);
    logger.error("openai.tts", "generateSpeech failed", {
      error: (error as Error).message,
    });
    return null;
  }
}
