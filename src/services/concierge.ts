import { createAdminClient } from "@/lib/supabase";
import { IntentDispatcher } from "@/services/concierge/IntentDispatcher";
import {
  ConciergeContext,
  ConciergeResponse,
} from "@/services/concierge/types";
import { Language, TRANSLATIONS } from "@/lib/i18n";
import { logger } from "@/lib/logger";

export class ConciergeService {
  private static dispatcher = new IntentDispatcher();

  static async processRequest(
    text: string,
    chatId: string,
    language: string = "fr",
  ): Promise<ConciergeResponse> {
    const validLang = (
      TRANSLATIONS[language as Language] ? language : "fr"
    ) as Language;

    const context: ConciergeContext = {
      text,
      chatId,
      language: validLang,
    };

    try {
      const handler = await this.dispatcher.getHandlerAsync(text);
      const result = await handler.handle(context);

      // Track Intent (Fire & Forget)
      const supabase = createAdminClient();
      if (supabase) {
        supabase
          .from("analytics_events")
          .insert({
            event_type: "chat_intent",
            category: "ai_concierge",
            label: result.intent,
            metadata: { text, language: validLang },
          })
          .then(({ error }) => {
            if (error)
              logger.warn("concierge", "analytics insert failed", {
                error: error.message,
              });
          });
      }

      return result;
    } catch (error) {
      const Sentry = await import("@sentry/nextjs");
      Sentry.captureException(error, {
        extra: { chatId, language: validLang },
      });
      logger.error("concierge", "processRequest failed", {
        error: (error as Error).message,
      });
      return {
        intent: "error",
        text: "Désolé, j'ai rencontré une petite difficulté technique. Pourriez-vous reformuler votre demande ? 🏛️",
      };
    }
  }
}
