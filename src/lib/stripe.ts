import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

console.log('[STRIPE INIT] Key available:', !!stripeSecretKey);
export const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;
if (!stripe) console.warn('[STRIPE INIT] Stripe failed to initialize. Key missing or empty.');

/**
 * Create a Stripe Checkout Session for an experience or reservation
 */
/**
 * Create a Stripe Checkout Session for a recurring merchant subscription
 */
export async function createSubscriptionSession(params: {
    merchantId: string;
    merchantEmail: string;
    priceInCents: number; // e.g. 2900 for 29.00€
    successUrl: string;
    cancelUrl: string;
}): Promise<string | null> {
    if (!stripe) {
        console.error('[STRIPE] Stripe not configured');
        return null;
    }

    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            customer_email: params.merchantEmail,
            line_items: [
                {
                    price_data: {
                        currency: 'eur',
                        product_data: {
                            name: 'Assisi Concierge - Plan Sponsorisé 🏆',
                            description: 'Abonnement Mensuel - Visibilité Maximal + 0% Commission',
                        },
                        unit_amount: params.priceInCents,
                        recurring: {
                            interval: 'month',
                        },
                    },
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: params.successUrl,
            cancel_url: params.cancelUrl,
            metadata: {
                merchantId: params.merchantId,
                type: 'merchant_subscription'
            },
        });

        console.log(`[STRIPE] Subscription session created: ${session.id}`);
        return session.url;

    } catch (error) {
        console.error('[STRIPE] Error creating subscription session:', error);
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
        console.error('[STRIPE] Stripe not configured');
        return null;
    }

    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'eur',
                        product_data: {
                            name: params.experienceName,
                            description: `Réservation via Assisi Concierge (Merchant: ${params.merchantId})`,
                        },
                        unit_amount: params.priceInCents,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: params.successUrl,
            cancel_url: params.cancelUrl,
            metadata: {
                experienceId: params.experienceId,
                merchantId: params.merchantId,
                source: 'assisi_concierge',
            },
        });

        console.log(`[STRIPE] Checkout session created: ${session.id}`);
        return session.url;

    } catch (error) {
        console.error('[STRIPE] Error creating checkout session:', error);
        return null;
    }
}
export function verifyWebhookSignature(
    payload: string | Buffer,
    signature: string,
    webhookSecret: string
): Stripe.Event | null {
    if (!stripe) return null;

    try {
        return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (error) {
        console.error('[STRIPE] Webhook signature verification failed:', error);
        return null;
    }
}
