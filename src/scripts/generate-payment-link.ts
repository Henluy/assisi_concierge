import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

console.log('DEBUG: STRIPE_SECRET_KEY loaded?', !!process.env.STRIPE_SECRET_KEY);
console.log('DEBUG: Key length:', process.env.STRIPE_SECRET_KEY?.length);

import readline from 'readline';

// Dynamic imports to ensure env is loaded first
const getStripe = async () => (await import('../lib/stripe'));
const getSupabase = async () => (await import('../lib/supabase'));

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(question: string): Promise<string> {
    return new Promise(resolve => rl.question(question, resolve));
}

async function main() {
    console.log('\n💳 === GÉNÉRATEUR LIEN DE PAIEMENT SPONSORISÉ ===\n');

    const merchantId = await ask('ID du Commerçant (Supabase UUID) : ');

    if (!merchantId) {
        console.log('❌ ID requis');
        rl.close();
        return;
    }

    // Fetch merchant details (optional, just for confirmation)
    let email = 'commercant@example.com';
    const libSupabase = await getSupabase();
    const supabase = libSupabase.createAdminClient();

    if (supabase) {
        const { data, error } = await supabase
            .from('merchants')
            .select('email, name')
            .eq('id', merchantId)
            .single();

        if (data) {
            console.log(`   Trouvé: ${data.name} (${data.email})`);
            email = data.email;
        } else {
            console.warn('⚠️  Commerçant non trouvé en base (utilisation email par défaut)');
        }
    }

    const price = 2900; // 29.00 EUR
    const { createSubscriptionSession } = await getStripe();

    const url = await createSubscriptionSession({
        merchantId,
        merchantEmail: email,
        priceInCents: price,
        successUrl: 'https://assisi-concierge.vercel.app/checkout/success',
        cancelUrl: 'https://assisi-concierge.vercel.app/checkout/cancel'
    });

    if (url) {
        console.log('\n✅ LIEN GÉNÉRÉ AVEC SUCCÈS :');
        console.log('--------------------------------------------------');
        console.log(url);
        console.log('--------------------------------------------------');
        console.log('Envoyez ce lien au commerçant pour activer le plan Sponsorisé.');
    } else {
    }

    rl.close();
}

main();
