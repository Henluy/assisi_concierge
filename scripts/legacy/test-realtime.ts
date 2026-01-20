import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { ConciergeService } from '@/services/concierge';

async function testRealtime() {
    console.log("globe_with_meridians Testing Real-Time Search Trigger...");

    // Query for something clearly ephemeral/new that won't be in local knowledge
    const query = "Qui a gagné le dernier match de football à Assise ?";

    console.log(`Query: "${query}"\n`);

    const response = await ConciergeService.processRequest(query, 'test-user', 'fr');

    console.log("Intent:", response.intent);
    console.log("Text Preview:", response.text.substring(0, 100) + "...");

    if (response.intent === 'search_realtime') {
        console.log("\n✅ PASS: Perplexity was triggered for real-time query.");
    } else {
        console.log("\n❌ FAIL: Perplexity was NOT triggered. (Maybe blocked by local threshold?)");
    }
}

testRealtime();
