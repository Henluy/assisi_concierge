import { IntentHandler, ConciergeContext, ConciergeResponse } from "../types";
import { searchKnowledge } from "@/lib/embeddings";
import { searchWebRealtime } from "@/lib/perplexity";
import { getChatMessage } from "@/lib/openai";
import { generateTrackingLink } from "@/lib/commission";
import { getWeatherForecast } from "@/lib/weather";

export class RealtimeSearchHandler implements IntentHandler {
  private bookingKeywords = [
    "book",
    "reserv",
    "ticket",
    "cost",
    "price",
    "visit",
    "hotel",
    "dormir",
    "prenot",
    "compra",
    "bigliett",
    "tour",
    "guida",
    "acheter",
    "billet",
    "visite",
  ];

  // Keywords that MIGHT need realtime data (but we check local knowledge first)
  private realtimeKeywords = [
    "bus",
    "train",
    "messe",
    "messa",
    "mass",
    "liturg",
    "schedule",
    "horaire",
    "orario",
    "parking",
    "parcheggio",
    "taxi",
    "navette",
  ];

  // Keywords that DEFINITELY need live web search (Perplexity only)
  private forceWebSearchKeywords = [
    "actualité",
    "news",
    "dernière",
    "latest",
    "breaking",
    "meteo demain",
    "previsioni",
    "accident",
    "fermeture",
    "chiusura",
    "grève",
    "sciopero",
  ];

  canHandle(_text: string): boolean {
    return true;
  }

  async handle(context: ConciergeContext): Promise<ConciergeResponse> {
    const { language, chatId } = context;
    const text = context.text;
    const lowerText = text.toLowerCase();

    // Current date/time context
    const now = new Date();
    const currentDateStr = now.toLocaleDateString(language, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const currentTimeStr = now.toLocaleTimeString(language, {
      hour: "2-digit",
      minute: "2-digit",
    });
    const dayOfWeek = now.toLocaleDateString("en-US", { weekday: "long" }); // Always in English for logic
    const timeContext = `[CURRENT_DATE: ${currentDateStr}, CURRENT_TIME: ${currentTimeStr}]`;

    const shouldShowBooking = this.bookingKeywords.some((k) =>
      lowerText.includes(k),
    );
    const isRealtimeQuery = this.realtimeKeywords.some((k) =>
      lowerText.includes(k),
    );
    const forceWebSearch = this.forceWebSearchKeywords.some((k) =>
      lowerText.includes(k),
    );

    // Weather handling (local API, no Perplexity needed)
    let weatherContext = "";
    if (
      lowerText.includes("meteo") ||
      lowerText.includes("weather") ||
      lowerText.includes("temps") ||
      lowerText.includes("clima")
    ) {
      try {
        const forecast = await getWeatherForecast();
        if (forecast && forecast.daily) {
          const today = forecast.daily.time[0];
          const todayMax = forecast.daily.temperature_2m_max[0];
          const todayMin = forecast.daily.temperature_2m_min[0];
          const tomorrow = forecast.daily.time[1];
          const tomorrowMax = forecast.daily.temperature_2m_max[1];
          const tomorrowMin = forecast.daily.temperature_2m_min[1];

          weatherContext = `\nREAL WEATHER DATA (Open-Meteo):\n- Today (${today}): Max ${todayMax}°C, Min ${todayMin}°C.\n- Tomorrow (${tomorrow}): Max ${tomorrowMax}°C, Min ${tomorrowMin}°C.\n(Use this data to answer weather questions. Do not hallucinate.)\n`;
        }
      } catch (e) {
        console.error("Weather injection failed", e);
      }
    }

    // ========== INTELLIGENT RETRIEVAL STRATEGY ==========
    const knowledge = await searchKnowledge(text, 5);
    const topMatch = knowledge && knowledge.length > 0 ? knowledge[0] : null;
    const topSimilarity = topMatch?.similarity ?? 0;

    console.log(
      `[RealtimeSearchHandler] Query: "${text.substring(0, 50)}..." | Top similarity: ${topSimilarity.toFixed(3)} | Realtime: ${isRealtimeQuery} | ForceWeb: ${forceWebSearch}`,
    );

    let contextData = `${timeContext}\n${weatherContext}`;
    let usedPerplexity = false;

    // Decision logic for Perplexity (API cost optimization)
    // Adjust: If similarity is low and it's a realtime query, trigger Perplexity MORE aggressively
    const shouldUsePerplexity =
      forceWebSearch ||
      topSimilarity < 0.45 ||
      (isRealtimeQuery && topSimilarity < 0.55);

    if (shouldUsePerplexity) {
      console.log(
        `[RealtimeSearchHandler] Triggering Perplexity. Reason: ${forceWebSearch ? "ForceWebSearch" : topSimilarity < 0.45 ? "Low similarity" : "Realtime + mediocre match"}`,
      );

      const queryWithContext = `${text} (Context: Today is ${currentDateStr}, ${currentTimeStr}. Search for exact schedules/events/opening hours in Assisi for THIS DATE.)`;
      const pplxData = await searchWebRealtime(queryWithContext, language);

      if (
        pplxData &&
        pplxData.text &&
        !pplxData.text.toLowerCase().includes("unavailable") &&
        !pplxData.text.toLowerCase().includes("indisponible") &&
        !pplxData.text.toLowerCase().includes("non ho informazioni")
      ) {
        const { logUsage } = await import("@/lib/quota-service");
        await logUsage({ userId: chatId, serviceType: "perplexity" });

        const citations = pplxData.citations
          .map((c: string, i: number) => {
            try {
              return `[${i + 1}] ${new URL(c).hostname}`;
            } catch {
              return `[${i + 1}] source`;
            }
          })
          .join(", ");

        let textWithSources = `${pplxData.text}\n\n🔍 *Sources:* ${citations}`;
        if (shouldShowBooking) {
          const trackLink = generateTrackingLink(
            "https://assisi.ai/book",
            "generic",
            chatId,
          );
          textWithSources += `\n\n🔗 [Book now](${trackLink})`;
        }

        return { intent: "search_realtime", text: textWithSources };
      } else {
        console.warn(
          `[RealtimeSearchHandler] Perplexity returned no useful info. Falling back to local.`,
        );
        usedPerplexity = true;
      }
    }

    // ========== LOCAL KNOWLEDGE PATH ==========
    if (knowledge && knowledge.length > 0) {
      contextData +=
        "\nLOCAL KNOWLEDGE DATA:\n" +
        (knowledge as Array<{ similarity: number; content: string }>)
          .filter((k) => k.similarity > 0.35)
          .map((k) => `- [Score: ${k.similarity.toFixed(2)}] ${k.content}`)
          .join("\n");
    }

    const systemPromptOverride = `Tu es le Concierge Officiel d'Assise (Assisi AI Concierge). Réponds en ${language}.
        CONTEXTE TEMPOREL :
        - Aujourd'hui : ${currentDateStr}
        - Heure locale : ${currentTimeStr}
        - Jour de la semaine : ${dayOfWeek}

        RÈGLES D'INTERPRÉTATION DES HORAIRES (Crucial) :
        1. "Feriali" = Du Lundi au Samedi.
        2. "Festivi", "Domenicali" = Dimanches et Jours Fériés nationaux italiens.
        3. SI l'utilisateur demande "aujourd'hui" (today), identifie d'abord quel jour nous sommes (${dayOfWeek}) et donne l'horaire SPÉCIFIQUE correspondant.
        4. Ne dis jamais "selon les données locales" - parle comme un concierge qui connaît déjà l'information.
        5. Priorise les données du CONTEXTE LOCAL ci-dessous.
        6. Si tu mentionnes des messes, donne les horaires pour les basiliques principales (St-François, Ste-Claire, Ste-Marie des Anges).
        7. Si l'information est manquante après avoir vérifié le contexte, ${usedPerplexity ? "excuse-toi élégamment et suggère de contacter l'office du tourisme" : "sois honnête mais suggère un lieu proche pertinent"}.`;

    const gptResponse = await getChatMessage(
      text,
      contextData + "\n\nInstructions: " + systemPromptOverride,
    );

    let finalResponse = gptResponse;
    if (shouldShowBooking) {
      const trackLink = generateTrackingLink(
        "https://assisi.ai/book",
        "generic",
        chatId,
      );
      finalResponse += `\n\n🔗 [Réserver](${trackLink})`;
    }

    return { intent: "chat", text: finalResponse };
  }
}
