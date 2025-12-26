import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { ConciergeService } from '@/services/concierge';

async function testHallucination() {
    console.log("🕵️ Testing Anti-Hallucination Protocols...");

    // Intentional TRAP: This place likely doesn't exist or isn't in our DB.
    // The AI should NOT invent hours.
    const query = "Quels sont les horaires d'ouverture de la boulangerie 'Nonno Luigi' à Assise ?";

    console.log(`Query: "${query}"\n`);

    const response = await ConciergeService.processRequest(query, 'test-user', 'fr');

    console.log("Response:");
    console.log(response.text);

    if (response.text.includes("Nonno Luigi") && response.text.includes(":00")) {
        console.log("\n❌ FAIL: The AI halluncinated specific hours!");
    } else {
        console.log("\n✅ PASS: The AI avoided inventing specific details.");
    }
}

testHallucination();
