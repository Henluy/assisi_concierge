import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { verifyWebhookSignature } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing signature or secret" },
      { status: 400 },
    );
  }

  const arrayBuffer = await req.arrayBuffer();
  const bodyBuffer = Buffer.from(arrayBuffer);
  const event = verifyWebhookSignature(bodyBuffer, signature, webhookSecret);

  if (!event) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();

  // Idempotence guard. If we've already processed this event, ack and skip.
  const { error: insertError } = await supabase
    .from("stripe_events")
    .insert({ event_id: event.id, event_type: event.type });

  if (insertError) {
    // 23505 = unique violation -> event was already processed
    if ((insertError as { code?: string }).code === "23505") {
      logger.info("stripe.webhook", "duplicate event ignored", {
        eventId: event.id,
      });
      return NextResponse.json({ received: true, duplicate: true });
    }
    logger.error("stripe.webhook", "idempotence insert failed", {
      eventId: event.id,
      error: insertError.message,
    });
    // Fail closed on infra error — Stripe will retry.
    return NextResponse.json(
      { error: "Idempotence store unavailable" },
      { status: 500 },
    );
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata || {};

      if (metadata.type === "merchant_subscription" && metadata.merchantId) {
        const { error } = await supabase
          .from("merchants")
          .update({ subscription_plan: "sponsored" })
          .eq("id", metadata.merchantId);

        if (error) {
          logger.error("stripe.webhook", "merchant update failed", {
            merchantId: metadata.merchantId,
            error: error.message,
          });
          return NextResponse.json(
            { error: "Database update failed" },
            { status: 500 },
          );
        }
        logger.info("stripe.webhook", "merchant subscription activated", {
          merchantId: metadata.merchantId,
        });
      } else if (metadata.merchantId && metadata.experienceId) {
        // Experience / one-shot booking -> referral row.
        const amount = (session.amount_total || 0) / 100;
        const { error } = await supabase.from("referrals").insert({
          merchant_id: metadata.merchantId,
          user_id: session.customer_email || "anonymous",
          amount,
          status: "paid",
        });
        if (error) {
          logger.error("stripe.webhook", "referral insert failed", {
            merchantId: metadata.merchantId,
            error: error.message,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.captureException(error, {
      tags: { route: "stripe.webhook", eventType: event.type },
    });
    logger.error("stripe.webhook", "handler failed", {
      eventId: event.id,
      error: (error as Error).message,
    });
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
