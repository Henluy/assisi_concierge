import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { ConciergeService } from '@/services/concierge';

async function runDebug() {
    console.log("🐛 Debugging specific chat case...");
    try {
        const response = await ConciergeService.processRequest("Quel temps fait-il demain ?", "test-user-debug", "fr");
        console.log("✅ Success!");
        console.log("Intent:", response.intent);
        console.log("Text:", response.text);
    } catch (error) {
        console.error("❌ Failed!");
        console.error(error);
    }
}

runDebug();
