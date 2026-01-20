import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { searchWebRealtime } from '@/lib/perplexity';
import { ConciergeService } from '@/services/concierge';

async function testPerplexity() {
    console.log("🌐 Testing Perplexity Intelligence...");

    const query = "Qui a peint la Basilique de San Francesco à Assise ?";
    console.log(`Query: "${query}"\n`);

    // Test 1: Direct API Call
    console.log("--- Test 1: Direct API ---");
    const result = await searchWebRealtime(query, 'fr');
    if (result) {
        console.log("✅ API Success!");
        console.log("Answer:", result.text.substring(0, 100) + "...");
        console.log("Citations:", result.citations);
    } else {
        console.error("❌ API Failed");
        return;
    }

    // Test 2: Service Integration (Fallback)
    console.log("\n--- Test 2: Service Integration ---");
    // We pass a query unlikely to be in local JSON or simple embeddings to trigger fallback
    const complexQuery = "Quelle est la météo exacte à Assise aujourd'hui et quels événements publics y a-t-il ce soir ?";
    const serviceResponse = await ConciergeService.processRequest(complexQuery, 'test-user', 'fr');

    console.log("Intent:", serviceResponse.intent);
    console.log("Response Preview:", serviceResponse.text.substring(0, 150) + "...");
}

testPerplexity();
