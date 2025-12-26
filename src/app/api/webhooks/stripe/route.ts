import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase';

// Disable body parsing, we need raw body for signature verification
export const config = {
    api: {
        bodyParser: false,
    },
};

export async function POST(req: NextRequest) {
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
        return NextResponse.json({ error: 'Missing signature or secret' }, { status: 400 });
    }

    try {
        // Read raw body
        const arrayBuffer = await req.arrayBuffer();
        const bodyBuffer = Buffer.from(arrayBuffer);

        const event = verifyWebhookSignature(bodyBuffer, signature, webhookSecret);

        if (!event) {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }

        // Handle specific event types
        if (event.type === 'checkout.session.completed') {
            const session = event.data.object as any; // Cast to any to access metadata easily
            const metadata = session.metadata || {};

            // 1. Merchant Subscription Handling
            if (metadata.type === 'merchant_subscription' && metadata.merchantId) {
                console.log(`✅ New subscription for merchant ${metadata.merchantId}`);

                const supabase = createAdminClient();
                if (supabase) {
                    const { error } = await supabase
                        .from('merchants')
                        .update({ subscription_plan: 'sponsored' })
                        .eq('id', metadata.merchantId);

                    if (error) {
                        console.error('Error updating merchant status:', error);
                        return NextResponse.json({ error: 'Database update failed' }, { status: 500 });
                    }
                }
            }
        }

        return NextResponse.json({ received: true });

    } catch (error) {
        console.error('Webhook Error:', error);
        return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
    }
}
