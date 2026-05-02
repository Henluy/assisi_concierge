import crypto from "crypto";
import { createAdminClient } from "./supabase";
import { logger } from "./logger";

function getSecret(): string {
  const secret = process.env.COMMISSION_HMAC_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "COMMISSION_HMAC_SECRET is missing or too short in production.",
      );
    }
    logger.warn(
      "commission",
      "COMMISSION_HMAC_SECRET missing — using insecure dev fallback.",
    );
    return "dev-secret-do-not-use-in-prod";
  }
  return secret;
}

export const signParams = (
  merchantId: string,
  userId: string = "anon",
): string => {
  const data = `${merchantId}:${userId}`;
  return crypto.createHmac("sha256", getSecret()).update(data).digest("hex");
};

export const verifySignature = (
  merchantId: string,
  userId: string,
  signature: string,
): boolean => {
  const expected = signParams(merchantId, userId);
  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
};

export const generateTrackingLink = (
  baseUrl: string,
  merchantId: string,
  userId: string = "anon",
) => {
  const signature = signParams(merchantId, userId);
  return `${baseUrl}?ref=${merchantId}&uid=${userId}&sig=${signature}`;
};

export const trackReferral = async (
  merchantId: string,
  userId: string,
  amount: number = 0,
) => {
  const supabase = createAdminClient();
  if (!supabase) return { error: "Supabase not initialized" };

  const { data, error } = await supabase
    .from("referrals")
    .insert({
      merchant_id: merchantId,
      user_id: userId,
      amount,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    logger.error("commission", "trackReferral insert failed", {
      error: error.message,
    });
    return { error };
  }
  return { data };
};
