import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables locally
dotenv.config({ path: '.env.local' });

// IMPORTANT: Import these AFTER dotenv config to ensure they get the keys
import { storeKnowledge } from '@/lib/embeddings';

async function ingestKnowledge() {
    console.log("📚 Starting Knowledge Ingestion...");

    const knowledgeDir = path.join(process.cwd(), 'knowledge');
    if (!fs.existsSync(knowledgeDir)) {
        console.error("❌ Knowledge directory not found.");
        return;
    }

    const files = fs.readdirSync(knowledgeDir);

    for (const file of files) {
        if (!file.endsWith('.md') && !file.endsWith('.txt')) continue;

        console.log(`\n📄 Processing: ${file}`);
        const filePath = path.join(knowledgeDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');

        // Simple chunking strategy: Split by headers or double newlines
        // For Markdown, splitting by '#' is effective
        const chunks = content.split(/^#\s/gm).filter(c => c.trim().length > 0);

        console.log(`   Found ${chunks.length} chunks.`);

        for (const chunk of chunks) {
            // Re-add the header # if it was stripped by split (optional, improving context)
            const textToEmbed = chunk.startsWith('#') ? chunk : `# ${chunk}`;
            const cleanText = textToEmbed.trim();

            if (cleanText.length < 20) continue; // Skip too short

            console.log(`   👉 Storing chunk: "${cleanText.substring(0, 50)}..."`);

            await storeKnowledge(cleanText, { source: file, type: 'markdown' });
        }
    }

    console.log("\n✅ Knowledge Ingestion Complete!");
}

ingestKnowledge();
