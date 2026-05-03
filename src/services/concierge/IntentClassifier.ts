import OpenAI from "openai";
import { logger } from "@/lib/logger";

/**
 * LLM-based Intent Classifier using GPT-4o-mini
 *
 * Replaces fragile regex-based detection with AI-powered classification
 * for better accuracy with complex user inputs.
 */

export type IntentType =
  | "audio_guide" // User wants an audio tour/guide
  | "crowd_prediction" // User asks about wait times, crowds, best time to visit
  | "restaurant" // User looking for food, restaurants, eating places
  | "experience" // User wants to book an activity, tour, experience
  | "realtime_info" // User asks for transit schedules, mass times, events, or weather
  | "general_search"; // General tourism question (fallback)

const INTENT_DESCRIPTIONS: Record<IntentType, string> = {
  audio_guide:
    "The user wants to listen to an audio guide, audio tour, or narrated history about a place.",
  crowd_prediction:
    "The user is asking about wait times, crowd levels, best time to visit, or when a place is less busy.",
  restaurant:
    "The user is looking for restaurants, food, where to eat, dining recommendations, or specific cuisine.",
  experience:
    "The user wants to book a tour, activity, experience, workshop, or ticket to an event.",
  realtime_info:
    "The user asks for transit schedules (bus, train, parking, taxi, shuttle), mass times (messe, messa, liturgy), specific today's events, or weather forecasts.",
  general_search:
    "A general tourism question about history, directions, information, or anything else not covered above.",
};

const SYSTEM_PROMPT = `You are an intent classifier for an AI tourism concierge in Assisi, Italy.
Your job is to classify user messages into one of these intents:

${Object.entries(INTENT_DESCRIPTIONS)
  .map(([intent, desc]) => `- ${intent}: ${desc}`)
  .join("\n")}

Respond with ONLY the intent name, nothing else. No explanation, no punctuation.
If unsure, respond with "general_search".`;

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

/**
 * Classify user intent using GPT-4o-mini
 * Fast and cheap (~$0.00015 per classification)
 */
export async function classifyIntent(userMessage: string): Promise<IntentType> {
  try {
    const openai = getOpenAIClient();

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      max_tokens: 20,
      temperature: 0, // Deterministic for consistency
    });

    const intent = response.choices[0]?.message?.content
      ?.trim()
      .toLowerCase() as IntentType;

    // Validate the response is a known intent
    if (Object.keys(INTENT_DESCRIPTIONS).includes(intent)) {
      return intent;
    }

    logger.warn("intent.classifier", "unknown intent, falling back", {
      intent,
    });
    return "general_search";
  } catch (error) {
    logger.error("intent.classifier", "LLM classification failed", {
      error: (error as Error).message,
    });
    return "general_search";
  }
}

/**
 * Fast regex-based fallback when LLM is unavailable.
 * Word-boundary anchored where the substring would otherwise leak across
 * unrelated words (e.g. "story" inside "history").
 */
export function classifyIntentFallback(text: string): IntentType {
  const lowerText = text.toLowerCase();

  if (
    /\b(audio|audioguid\w*|ascolta|listen|racc?ont\w*)\b|guide.*audio/i.test(
      lowerText,
    )
  ) {
    return "audio_guide";
  }
  if (
    /\b(attesa|wait|crowd|crowded|affluenza|affollament\w*|folla|gente|monde|foule|quanta gente|best time|when.*(visit|go|come))\b/i.test(
      lowerText,
    )
  ) {
    return "crowd_prediction";
  }
  if (
    /\b(ristorant\w*|restaurant\w*|manger|mangia\w*|eat|eating|food|pizza|trattoria|osteria|pranzo|cena|lunch|dinner|déjeuner|dîner)\b/i.test(
      lowerText,
    )
  ) {
    return "restaurant";
  }
  if (
    /\b(book|booking|prenot\w*|réserv\w*|experience|workshop|atelier|ticket\w*|bigliett\w*)\b|\btour\b/i.test(
      lowerText,
    )
  ) {
    return "experience";
  }
  if (
    /\b(messe|messa|liturg\w*|bus|train|parking|parcheggio|meteo|weather|previsioni|clima)\b/i.test(
      lowerText,
    )
  ) {
    return "realtime_info";
  }

  return "general_search";
}
