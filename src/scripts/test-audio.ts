import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Dynamic imports to ensure env is loaded first
const getConcierge = async () => (await import('../services/concierge'));
import fs from 'fs';
import path from 'path';

async function testAudio() {
    console.log('🎧 === TEST AUDIO GUIDE ===\n');

    const { ConciergeService } = await getConcierge();

    const query = "Raconte-moi l'histoire de la Basilique";
    console.log(`User Input: "${query}"`);

    try {
        const response = await ConciergeService.processRequest(query, 'test-audio-user', 'fr');

        console.log('\nResponse Text:', response.text);
        console.log('Intent:', response.intent);

        if (response.audio) {
            console.log(`\n✅ Audio buffer received (${response.audio.length} bytes)`);
            const outputPath = path.join(process.cwd(), 'test_output.mp3');
            fs.writeFileSync(outputPath, response.audio);
            console.log(`🎵 Audio saved to: ${outputPath}`);
        } else {
            console.error('\n❌ No audio returned.');
        }

    } catch (e) {
        console.error('Error:', e);
    }
}

testAudio();
