import Stripe from "stripe";
import { logger } from "./logger";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
export const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

if (!stripe && process.env.NODE_ENV === "production") {
  logger.error("stripe", "STRIPE_SECRET_KEY missing in production");
}

/**
 * Create a Stripe Checkout Session for a recurring merchant subscription
 */
export async function createSubscriptionSession(params: {
  merchantId: string;
  merchantEmail: string;
  priceInCents: number;
  successUrl: string;
  cancelUrl: string;
}): Promise<string | null> {
  if (!stripe) {
    logger.error(
      "stripe",
      "createSubscriptionSession called but Stripe not configured",
    );
    return null;
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      customer_email: params.merchantEmail,
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Assisi Concierge - Plan Sponsorisé 🏆",
              description:
                "Abonnement Mensuel - Visibilité Maximal + 0% Commission",
            },
            unit_amount: params.priceInCents,
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: {
        merchantId: params.merchantId,
        type: "merchant_subscription",
      },
    });

    logger.info("stripe", "subscription session created", {
      sessionId: session.id,
    });
    return session.url;
  } catch (error) {
    logger.error("stripe", "createSubscriptionSession failed", {
      error: (error as Error).message,
    });
    return null;
  }
}

/**
 * Create a Stripe Checkout Session for an experience or reservation
 */
export async function createCheckoutSession(params: {
  experienceId: string;
  experienceName: string;
  priceInCents: number;
  merchantId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<string | null> {
  if (!stripe) {
    logger.error(
      "stripe",
      "createCheckoutSession called but Stripe not configured",
    );
    return null;
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: params.experienceName,
              description: `Réservation via Assisi Concierge (Merchant: ${params.merchantId})`,
            },
            unit_amount: params.priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: {
        experienceId: params.experienceId,
        merchantId: params.merchantId,
        source: "assisi_concierge",
      },
    });

    logger.info("stripe", "checkout session created", {
      sessionId: session.id,
    });
    return session.url;
  } catch (error) {
    logger.error("stripe", "createCheckoutSession failed", {
      error: (error as Error).message,
    });
    return null;
  }
}

export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string,
  webhookSecret: string,
): Stripe.Event | null {
  if (!stripe) return null;
  try {
    return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    logger.warn("stripe", "webhook signature verification failed", {
      error: (error as Error).message,
    });
    return null;
  }
}
