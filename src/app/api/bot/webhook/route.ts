import { NextRequest, NextResponse } from "next/server";
import { sendTelegramMessage, getTelegramFileUrl, bot } from "@/lib/telegram";
import { analyzeImage } from "@/lib/openai";
import { ConciergeService } from "@/services/concierge";
import { checkQuota, logUsage } from "@/lib/quota-service";
import { withApiHandler } from "@/lib/api-handler";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const maxDuration = 60;

export const POST = withApiHandler(
  "bot.webhook.POST",
  async (req: NextRequest) => {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const providedSecret = req.headers.get("x-telegram-bot-api-secret-token");

    if (expectedSecret) {
      if (providedSecret !== expectedSecret) {
        logger.warn("bot.webhook", "invalid telegram secret");
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else if (process.env.NODE_ENV === "production") {
      // In production, refuse to run without a configured secret.
      logger.error("bot.webhook", "TELEGRAM_WEBHOOK_SECRET not set");
      return NextResponse.json(
        { error: "Server misconfigured" },
        { status: 500 },
      );
    }

    const update = await req.json();
    if (!update.message) {
      return NextResponse.json({ ok: true });
    }

    const chatId = update.message.chat.id;
    const languageCode = update.message.from?.language_code || "fr";
    const userId = `tg:${chatId}`;

    const { allowed, message: quotaMessage } = await checkQuota(userId);
    if (!allowed) {
      await sendTelegramMessage(
        chatId,
        quotaMessage || "🚫 Limite atteinte. Veuillez passer au Premium.",
      );
      return NextResponse.json({ ok: true });
    }

    if (update.message.photo) {
      const photos = update.message.photo;
      const largestPhoto = photos[photos.length - 1];
      await sendTelegramMessage(
        chatId,
        "🏛️ **Analyse de votre photo...**\n\nJe recherche des monuments, fresques ou spécialités locales dans ma base de connaissances d'Assise.",
      );
      const imageUrl = await getTelegramFileUrl(largestPhoto.file_id);
      if (imageUrl) {
        const analysis = await analyzeImage(imageUrl);
        await logUsage({ userId, serviceType: "vision" });
        await sendTelegramMessage(
          chatId,
          `👁️ **Oracle Local :**\n\n${analysis}`,
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (update.message.text) {
      const text = String(update.message.text).slice(0, 2000);
      const response = await ConciergeService.processRequest(
        text,
        userId,
        languageCode,
      );
      await logUsage({ userId, serviceType: "openai_chat" });

      if (response.intent === "audio" && response.audio && bot) {
        await sendTelegramMessage(chatId, "🎙️ " + response.text);
        await bot.telegram.sendVoice(chatId, {
          source: response.audio,
          filename: "audioguide.mp3",
        });
        await logUsage({ userId, serviceType: "tts" });
      } else {
        await sendTelegramMessage(chatId, response.text);
      }
    }

    return NextResponse.json({ ok: true });
  },
);
