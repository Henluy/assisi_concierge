import QRCode from "qrcode";
import fs from "fs";
import path from "path";

const BOT_USERNAME = process.env.TELEGRAM_BOT_USERNAME || "AssisiGuideBot";
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://assisi-concierge.vercel.app";
const BOT_LINK = `https://t.me/${BOT_USERNAME}`;
const WEB_LINK = `${BASE_URL.replace(/\/$/, "")}/chat`;

async function generateQRCodes() {
  console.log("🎨 Generating QR Codes for Assisi Concierge...\n");

  const outputDir = path.join(process.cwd(), "public", "qr");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const telegramQRPath = path.join(outputDir, "telegram-bot.png");
  await QRCode.toFile(telegramQRPath, BOT_LINK, {
    width: 400,
    margin: 2,
    color: { dark: "#1e40af", light: "#ffffff" },
  });
  console.log(`✅ Telegram QR: ${telegramQRPath} (${BOT_LINK})`);

  const webQRPath = path.join(outputDir, "web-chat.png");
  await QRCode.toFile(webQRPath, WEB_LINK, {
    width: 400,
    margin: 2,
    color: { dark: "#2563eb", light: "#ffffff" },
  });
  console.log(`✅ Web Chat QR: ${webQRPath} (${WEB_LINK})`);

  const flyerHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Segoe UI', sans-serif; text-align: center; padding: 40px; }
        h1 { color: #1e3a5f; font-size: 32px; }
        .subtitle { color: #666; font-size: 18px; margin-bottom: 40px; }
        .qr-container { display: flex; justify-content: center; gap: 60px; margin: 40px 0; }
        .qr-box { background: #f8f9fa; padding: 30px; border-radius: 20px; }
        .qr-box img { width: 200px; height: 200px; }
        .qr-box h3 { margin-top: 15px; color: #333; }
        .features { display: flex; justify-content: center; gap: 30px; margin-top: 40px; }
        .feature { background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 15px 25px; border-radius: 12px; }
        footer { margin-top: 50px; color: #999; font-size: 14px; }
    </style>
</head>
<body>
    <div class="header">
        <img src="../brand_logo.png" alt="Assisi Logo" style="width: 120px; border-radius: 50%; border: 3px solid #d97706; margin-bottom: 20px;">
        <h1>🇮🇹 Assisi AI Concierge</h1>
    </div>
    <p class="subtitle">Votre guide intelligent à Assise / Your intelligent guide in Assisi</p>
    <div class="qr-container">
        <div class="qr-box"><img src="telegram-bot.png" alt="Telegram QR"><h3>📱 Telegram</h3></div>
        <div class="qr-box"><img src="web-chat.png" alt="Web QR"><h3>💻 Web App</h3></div>
    </div>
    <div class="features">
        <div class="feature">🍽️ Ristoranti</div>
        <div class="feature">🙏 Messe</div>
        <div class="feature">🎧 Audioguide</div>
        <div class="feature">📸 Foto AI</div>
    </div>
    <footer>Powered by Assisi Concierge AI · Multilingue (IT/EN/FR/DE/ES)</footer>
</body>
</html>`;

  fs.writeFileSync(path.join(outputDir, "flyer.html"), flyerHTML);
  console.log("🎉 QR Codes generated in /public/qr/");
}

generateQRCodes().catch((err) => {
  console.error("QR generation failed:", err);
  process.exitCode = 1;
});
