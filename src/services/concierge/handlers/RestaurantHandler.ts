import { IntentHandler, ConciergeContext, ConciergeResponse } from "../types";
import { searchPlaces } from "@/lib/google-places";
import { getMonetizedLink } from "@/lib/monetization";
import { t } from "@/lib/i18n";
import { searchKnowledge } from "@/lib/embeddings";

export class RestaurantHandler implements IntentHandler {
  private keywords = [
    "mangiare",
    "eat",
    "manger",
    "ristorante",
    "restaurant",
    "pizza",
    "pizzeria",
    "trattoria",
    "déjeuner",
    "dîner",
    "pranzo",
    "cena",
  ];

  canHandle(text: string): boolean {
    const lower = text.toLowerCase();
    return this.keywords.some((k) => lower.includes(k));
  }

  async handle(context: ConciergeContext): Promise<ConciergeResponse> {
    const { language, text } = context;
    const label = t("chat.restaurants", language);

    // 1. Search in enriched Knowledge Base first (Hospitality seeded data)
    // Knowledge rows come from a raw RPC call; shape is loosely typed.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let knowledgeResults: any[] = [];
    try {
      // Enhanced searching with error handling
      knowledgeResults = await searchKnowledge(text, 5);
    } catch (error) {
      console.warn(
        "[RestaurantHandler] Knowledge search failed (likely missing env vars or DB issue), falling back:",
        error,
      );
      knowledgeResults = [];
    }

    let filteredKnowledge = knowledgeResults
      .filter(
        (k) =>
          (k.metadata?.type === "hospitality" ||
            k.metadata?.type === "restaurant") &&
          k.similarity > 0.45, // Strict similarity to avoid random noise
      )
      .slice(0, 4); // Take top 4

    // If specific intent like "pizza", filter more strictly if possible
    if (text.toLowerCase().includes("pizza")) {
      const pizzaPlaces = filteredKnowledge.filter((k) =>
        k.content.toLowerCase().includes("pizza"),
      );
      if (pizzaPlaces.length > 0) {
        filteredKnowledge = pizzaPlaces;
      }
    }

    let response = `🍽 *${label} Assisi:*\n\n`;
    let hasKnowledgeMatches = false;

    // 2. Process Knowledge Matches
    if (filteredKnowledge.length > 0) {
      hasKnowledgeMatches = true;
      for (const k of filteredKnowledge) {
        const name = k.metadata?.name || "Lieu";
        const desc = k.content
          .split(". Type:")[0]
          .replace("HOSPITALITY ASSISI: ", "");
        // Extract price if available in content (simple heuristic or Regex)
        const priceMatch = k.content.match(/Prix: (.*?)\n/);
        const price = priceMatch ? priceMatch[1] : "";

        response += `• *${name}*\n`;
        if (price) response += `  💰 ${price}\n`;

        // Extract short description (first 1-2 sentences)
        const shortDesc = k.content.split("\n")[1]?.trim() || "";
        if (shortDesc) response += `  _${shortDesc}_\n`;

        // Add Google/Booking link if we can match it dynamically
        const { url } = await getMonetizedLink({
          place_id: `kn_${k.id}`,
          name: name,
          types: ["restaurant"],
        });

        if (url) {
          response += `  👉 [Réserver / Info](${url})\n`;
        }
        response += `\n`;
      }
    }

    // 3. Fallback to Google Places if no knowledge found
    if (!hasKnowledgeMatches) {
      console.log(
        "[RestaurantHandler] No local knowledge found, falling back to Google Places API",
      );
      const googleData = await searchPlaces("restaurant");

      if (googleData && googleData.length > 0) {
        for (const r of googleData.slice(0, 3)) {
          response += `• *${r.name}* (⭐${r.rating || "N/A"})\n`;
          const { url } = await getMonetizedLink({
            place_id: r.place_id,
            name: r.name,
            types: ["restaurant"],
          });
          if (url) {
            response += `  👉 [Réserver](${url})\n`;
          }
          response += `\n`;
        }
      } else {
        response +=
          "_Je n'ai pas trouvé de résultats spécifiques pour l'instant. Essayez de demander 'restaurants centre ville'._";
      }
    }

    return { intent: "restaurant", text: response };
  }
}
