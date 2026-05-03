import { NextRequest, NextResponse } from "next/server";
import { sendTelegramMessage } from "@/lib/telegram";
import { withApiHandler, rateLimit } from "@/lib/api-handler";
import { getClientIp } from "@/lib/api-auth";
import { verifyTurnstile } from "@/lib/turnstile";
import { logger } from "@/lib/logger";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_PER_IP = 5; // registrations per hour
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

export const POST = withApiHandler(
  "partners.register.POST",
  async (req: NextRequest) => {
    const ip = getClientIp(req);
    if (!rateLimit(`register:${ip}`, RATE_LIMIT_PER_IP, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const {
      businessName,
      email,
      password,
      phone,
      businessType,
      address,
      website,
      message,
      turnstileToken,
    } = body as Record<string, string | undefined>;

    if (!businessName || !email || !password || !businessType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Reject the request if the captcha didn't pass. We accept the dev test
    // token automatically (verifyTurnstile uses the public test secret when
    // TURNSTILE_SECRET is unset).
    const captcha = await verifyTurnstile(turnstileToken, ip);
    if (!captcha.ok) {
      logger.warn("partners.register", "captcha failed", {
        errors: captcha.errors,
      });
      return NextResponse.json(
        { error: "Captcha failed", details: captcha.errors },
        { status: 400 },
      );
    }
    if (password.length < 10) {
      return NextResponse.json(
        { error: "Password must be at least 10 characters" },
        { status: 400 },
      );
    }
    if (businessName.length > 200 || businessType.length > 100) {
      return NextResponse.json({ error: "Field too long" }, { status: 413 });
    }

    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChatId) {
      const notificationText = `🚀 **Nuova Richiesta Partner!**

🏛️ **Business**: ${businessName}
📧 **Email**: ${email}
📞 **Telefono**: ${phone || "N/D"}
🏢 **Tipo**: ${businessType}
📍 **Indirizzo**: ${address || "N/D"}
🌐 **Sito**: ${website || "N/D"}

💬 **Messaggio**:
${message || "Nessun messaggio."}

---
Assisi AI Concierge B2B`;
      await sendTelegramMessage(parseInt(adminChatId), notificationText);
    } else {
      logger.warn("partners.register", "TELEGRAM_ADMIN_CHAT_ID not defined");
    }

    const { createAdminClient } = await import("@/lib/supabase");
    const supabase = createAdminClient();

    // email_confirm:false => Supabase sends a confirmation email; we don't trust the user owns it yet.
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: {
          status: "pending",
          role: "partner",
          business_name: businessName,
        },
      });

    if (authError || !authData.user) {
      logger.warn("partners.register", "auth creation failed", {
        error: authError?.message,
      });
      return NextResponse.json(
        { error: authError?.message || "Registration failed" },
        { status: 400 },
      );
    }

    const { error } = await supabase.from("partners").insert({
      id: authData.user.id,
      business_name: businessName,
      email,
      phone,
      business_type: businessType,
      address,
      website,
      message,
      status: "pending",
    });

    if (error) {
      logger.error("partners.register", "partners insert failed", {
        error: error.message,
      });
    }

    return NextResponse.json({
      ok: true,
      message: "Registration received. Check your inbox to confirm your email.",
    });
  },
);
