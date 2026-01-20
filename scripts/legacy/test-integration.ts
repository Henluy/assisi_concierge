import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { checkUserQuota, incrementUserQuota } from '../lib/monetization';
import { ConciergeService } from '../services/concierge';

async function testIntegration() {
    console.log('🧪 === TEST INTEGRATION: Quotas & Links ===\n');

    // 1. Test Quota
    console.log('--- Test 1: Quotas ---');
    const testUser = 'test-user-' + Date.now();

    for (let i = 1; i <= 6; i++) {
        const { allowed, remaining } = await checkUserQuota(testUser);
        console.log(`Call ${i}: Allowed=${allowed}, Remaining=${remaining}`);
        if (allowed) {
            await incrementUserQuota(testUser);
        }
    }

    // 2. Test Chat Links
    console.log('\n--- Test 2: Chat Links ---');
    // We mock the "mangiare" intent which calls searchPlaces
    // Note: searchPlaces might fail if no key, but google-places has fallback/mocking logic?
    // Let's rely on the fact that searchPlaces returns *something* or we might need to mock it if it hits real API and fails.
    // In this env, we might hit real API if key is there, or fail. 
    // Ideally we should mock searchPlaces, but let's try running it. 
    // Expectation: if it runs, we see links.

    try {
        const response = await ConciergeService.processRequest('Je veux manger', 'test-user-chat');
        console.log('Intent:', response.intent);
        console.log('Response Preview:');
        console.log(response.text.substring(0, 500)); // Print first 500 chars

        if (response.text.includes('http')) {
            console.log('\n✅ SUCCÈS: Des liens ont été détectés dans la réponse.');
        } else {
            console.log('\n⚠️ ATTENTION: Aucun lien détecté (peut-être normal si pas de résultats).');
        }

    } catch (e) {
        console.error('Error testing chat:', e);
    }
}

testIntegration();
