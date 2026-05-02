import { IntentHandler } from "./types";
import { AudioGuideHandler } from "./handlers/AudioGuideHandler";
import { CrowdPredictionHandler } from "./handlers/CrowdPredictionHandler";
import { RestaurantHandler } from "./handlers/RestaurantHandler";
import { ExperienceHandler } from "./handlers/ExperienceHandler";
import { RealtimeSearchHandler } from "./handlers/RealtimeSearchHandler";
import {
  classifyIntent,
  classifyIntentFallback,
  type IntentType,
} from "./IntentClassifier";
import { logger } from "@/lib/logger";

const LLM_FALLBACK_MIN_WORDS = 5;

export class IntentDispatcher {
  private handlerMap: Map<IntentType, IntentHandler>;
  private fallbackHandler: IntentHandler;

  constructor() {
    this.fallbackHandler = new RealtimeSearchHandler();

    this.handlerMap = new Map<IntentType, IntentHandler>([
      ["audio_guide", new AudioGuideHandler()],
      ["crowd_prediction", new CrowdPredictionHandler()],
      ["restaurant", new RestaurantHandler()],
      ["experience", new ExperienceHandler()],
      ["realtime_info", this.fallbackHandler],
      ["general_search", this.fallbackHandler],
    ]);
  }

  /**
   * Resolve handler with cost-conscious strategy:
   *   1. Regex-based classification first (free, fast).
   *   2. If regex matches a specific intent, use it.
   *   3. Otherwise (catch-all `general_search` AND message is non-trivial),
   *      delegate to the LLM classifier — much smaller share of traffic.
   */
  async getHandlerAsync(text: string): Promise<IntentHandler> {
    const fastIntent = classifyIntentFallback(text);
    if (fastIntent !== "general_search") {
      return this.handlerMap.get(fastIntent) || this.fallbackHandler;
    }

    const wordCount = text.trim().split(/\s+/).length;
    if (wordCount < LLM_FALLBACK_MIN_WORDS) {
      return this.fallbackHandler;
    }

    try {
      const intent = await classifyIntent(text);
      return this.handlerMap.get(intent) || this.fallbackHandler;
    } catch (error) {
      logger.warn(
        "intent.dispatcher",
        "LLM classify failed, using regex result",
        {
          error: (error as Error).message,
        },
      );
      return this.fallbackHandler;
    }
  }

  /**
   * Synchronous regex-based handler resolution.
   * Used for tests and contexts where async is not available.
   */
  getHandler(text: string): IntentHandler {
    const intent = classifyIntentFallback(text);
    return this.handlerMap.get(intent) || this.fallbackHandler;
  }
}
