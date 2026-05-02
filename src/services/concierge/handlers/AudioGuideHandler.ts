import { IntentHandler, ConciergeContext, ConciergeResponse } from "../types";
import { getChatMessage, generateSpeech } from "@/lib/openai";
import { TRANSLATIONS } from "@/lib/i18n";
import { logUsage } from "@/lib/quota-service";

export class AudioGuideHandler implements IntentHandler {
  private keywords = ["audio", "guide", "voice", "raconte"];

  canHandle(text: string): boolean {
    const lower = text.toLowerCase();
    return this.keywords.some((k) => lower.includes(k));
  }

  async handle(context: ConciergeContext): Promise<ConciergeResponse> {
    const { text, language } = context;
    const langLabels = TRANSLATIONS[language];

    const prompt = `
            User wants an audio guide about: "${text}".
            Generate a short, engaging, spoken-style summary (max 2 sentences) suitable for a tourist audio guide.
            Language: ${language}.
            Start directly with the content.
        `;

    const summary = await getChatMessage(prompt);
    const audioBuffer = await generateSpeech(summary);

    await logUsage({ userId: context.chatId, serviceType: "openai_chat" });
    if (audioBuffer) {
      await logUsage({ userId: context.chatId, serviceType: "tts" });
    }

    return {
      intent: "audio",
      text: `🎧 ${langLabels.audio}:\n\n"${summary}"`,
      audio: audioBuffer || undefined,
    };
  }
}
