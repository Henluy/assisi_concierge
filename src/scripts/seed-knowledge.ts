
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
    const { default: placesExtended } = await import('../data/places_extended.json');
    const allPlaces = [...places, ...placesExtended];

    for (const place of allPlaces) {
        // Create a rich text chunk description
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = place as any;
        const content = `${p.type?.toUpperCase()}: ${p.name}. ${p.description} 
        ${p.address ? `Adresse: ${p.address}.` : ''} 
        ${p.rating ? `Note: ${p.rating}/5.` : ''} 
        ${p.secret_details ? `Détails secrets: ${p.secret_details.join(', ')}` : ''}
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

    // 3. Seed Gastronomy (New)
    try {
        const gastronomy = (await import('../data/gastronomy.json')).default;
        for (const dish of gastronomy) {
            const content = `PLAT TYPIQUE: ${dish.name}. Type: ${dish.type}. Description: ${dish.description} 
            Authenticité: ${dish.authenticity}.`;

            console.log(`Processing Dish: ${dish.name}...`);

            await storeKnowledge(content, {
                id: dish.id,
                name: dish.name,
                type: 'gastronomy',
                sources: dish.sources
            });
            count++;
        }
    } catch {
        console.warn('⚠️ No gastronomy.json found or error loading it.');
    }

    // 4. Seed Logistics (Parking & ZTL)
    try {
        const logistics = (await import('../data/logistics.json')).default;
        for (const item of logistics) {
            const content = `${item.type?.toUpperCase()}: ${item.name}. ${item.description} 
            Informazioni pratiche: ${item.practical_info}.`;

            console.log(`Processing Logistics: ${item.name}...`);

            await storeKnowledge(content, {
                id: item.id,
                name: item.name,
                type: 'logistics',
                coords: item.coords
            });
            count++;
        }
    } catch {
        console.warn('⚠️ No logistics.json found or error loading it.');
    }

    console.log(`✅ Seeding complete! Processed ${count} items.`);
};

main();
