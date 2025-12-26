
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import places from '../data/places.json';
// Dynamic import to ensure process.env is populated before the lib is loaded
const main = async () => {
    // Import helper dynamically
    const { storeKnowledge } = await import('../lib/embeddings');

    console.log('🌱 Starting Knowledge Seeding...');

    // Warning: ensure SUPABASE_URL/KEY are loaded
    if (!process.env.SUPABASE_URL) {
        console.error('❌ Missing SUPABASE_URL');
        return;
    }

    let count = 0;

    // 1. Seed Places
    for (const place of places) {
        // Create a rich text chunk description
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = place as any;
        const content = `${p.type?.toUpperCase()}: ${p.name}. ${p.description} 
        ${p.address ? `Adresse: ${p.address}.` : ''} 
        ${p.rating ? `Note: ${p.rating}/5.` : ''} 
        ${p.secret_local ? `Conseil local: ${p.secret_local}` : ''}`;

        console.log(`Processing Place: ${p.name}...`);

        await storeKnowledge(content, {
            id: p.id,
            name: p.name,
            type: p.type,
            coords: p.coords
        });
        count++;
    }

    // 2. Seed Events (New)
    try {
        const events = (await import('../data/events.json')).default;
        for (const event of events) {
            const content = `ÉVÉNEMENT: ${event.name}. Type: ${event.type}. Description: ${event.description} 
            Dates: du ${event.start_date} au ${event.end_date}. 
            Lieu: ${event.location}.`;

            console.log(`Processing Event: ${event.name}...`);

            await storeKnowledge(content, {
                id: event.id,
                name: event.name,
                type: 'event',
                start_date: event.start_date,
                end_date: event.end_date,
                coords: event.coords
            });
            count++;
        }
    } catch {
        console.warn('⚠️ No events.json found or error loading it.');
    }

    console.log(`✅ Seeding complete! Processed ${count} items.`);
};

main();
