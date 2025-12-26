import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';
import { createCheckoutSession } from '@/lib/stripe';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { experienceId, date, userId = 'guest' } = body;

        if (!experienceId || !date) {
            return NextResponse.json({ error: 'Missing experienceId or date' }, { status: 400 });
        }

        const supabase = createAdminClient();
        if (!supabase) {
            return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
        }

        // 1. Fetch Experience Details
        const { data: experience, error: expError } = await supabase
            .from('experiences')
            .select('*')
            .eq('id', experienceId)
            .single();

        if (expError || !experience) {
            return NextResponse.json({ error: 'Experience not found' }, { status: 404 });
        }

        // 2. Create Pending Booking
        const { data: booking, error: bookingError } = await supabase
            .from('bookings')
            .insert({
                experience_id: experienceId,
                user_id: userId,
                date: date,
                status: 'pending',
                amount_paid: experience.price
            })
            .select()
            .single();

        if (bookingError) {
            console.error('Booking Error:', bookingError);
            return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
        }

        // 3. Generate Stripe Session
        const merchantId = experience.merchant_id; // Pass this to Stripe metadata for split payments later if needed
        const sessionUrl = await createCheckoutSession({
            experienceId: experienceId,
            experienceName: experience.title,
            priceInCents: Math.round(experience.price * 100),
            merchantId: merchantId || 'platform',
            successUrl: `https://assisi.ai/checkout/success?bookingId=${booking.id}`,
            cancelUrl: `https://assisi.ai/checkout/cancel`
        });

        if (!sessionUrl) {
            return NextResponse.json({ error: 'Failed to create payment link' }, { status: 500 });
        }

        // 4. Update Booking with Session ID (Optional, implicit in Stripe metadata)
        // await supabase.from('bookings').update({ stripe_session_id: sessionId }).eq('id', booking.id);

        return NextResponse.json({
            bookingId: booking.id,
            paymentUrl: sessionUrl
        });

    } catch (error) {
        console.error('Booking API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
