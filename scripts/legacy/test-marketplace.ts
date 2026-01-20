import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Dynamic imports to ensure env is loaded first
const getStripe = async () => (await import('../lib/stripe'));
const getSupabase = async () => (await import('../lib/supabase'));

async function testMarketplace() {
    console.log('🍷 === TEST MARKETPLACE ===\n');

    const { supabase } = await getSupabase();
    if (!supabase) {
        console.error('❌ Supabase manquant');
        return;
    }

    // 1. Create Dummy Experience
    console.log('1. Creating Test Experience...');
    const { data: exp, error } = await supabase
        .from('experiences')
        .insert({
            title: 'Test Experience ' + Date.now(),
            description: 'Testing bookings',
            price: 15.00,
            category: 'food',
            duration_min: 60
        })
        .select()
        .single();

    if (error || !exp) {
        console.error('❌ Failed to create experience:', error);
        return;
    }
    console.log(`✅ Created Experience: ${exp.title} (${exp.id})`);

    // 2. Simulate Booking (Calling Stripe Logic directly acting as API)
    console.log('\n2. Generating Payment Link...');
    const { createCheckoutSession } = await getStripe();

    const url = await createCheckoutSession({
        experienceId: exp.id,
        experienceName: exp.title,
        priceInCents: exp.price * 100,
        merchantId: 'test-merchant',
        successUrl: 'http://localhost:3000/success',
        cancelUrl: 'http://localhost:3000/cancel'
    });

    if (url && url.includes('checkout.stripe.com')) {
        console.log('✅ Payment Link Generated:', url);
    } else {
        console.error('❌ Failed to generate link');
    }

    // Cleanup
    await supabase.from('experiences').delete().eq('id', exp.id);
}

testMarketplace();
