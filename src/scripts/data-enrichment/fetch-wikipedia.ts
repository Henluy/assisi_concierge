/**
 * Wikipedia/Wikidata Enrichment Script
 * 
 * Fetches descriptions and metadata for Assisi landmarks from Wikipedia.
 * Uses the Wikipedia API to get summaries in multiple languages.
 * 
 * Usage: npx tsx src/scripts/data-enrichment/fetch-wikipedia.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// List of key Assisi landmarks to enrich
const LANDMARKS = [
    'Basilica di San Francesco d\'Assisi',
    'Basilica di Santa Chiara',
    'Rocca Maggiore (Assisi)',
    'Cattedrale di San Rufino',
    'Chiesa di Santa Maria sopra Minerva',
    'Eremo delle Carceri',
    'Basilica di Santa Maria degli Angeli',
    'Porziuncola',
    'San Damiano (Assisi)',
    'Sacro Convento',
    'Museo diocesano di Assisi',
    'Foro romano di Assisi',
    'Piazza del Comune (Assisi)',
    'Fonte Maggiore (Assisi)',
    'Teatro Metastasio (Assisi)'
];

// Wikipedia API endpoints
const WIKI_API = {
    it: 'https://it.wikipedia.org/api/rest_v1/page/summary/',
    en: 'https://en.wikipedia.org/api/rest_v1/page/summary/',
    fr: 'https://fr.wikipedia.org/api/rest_v1/page/summary/'
};

// Fetch Wikipedia summary for a topic
async function fetchWikiSummary(title: string, lang: 'it' | 'en' | 'fr' = 'it'): Promise<any> {
    const encodedTitle = encodeURIComponent(title.replace(/ /g, '_'));
    const url = `${WIKI_API[lang]}${encodedTitle}`;

    try {
        const response = await fetch(url, {
            headers: { 'User-Agent': 'AssisiConcierge/1.0 (https://assisi-concierge.vercel.app)' }
        });

        if (!response.ok) {
            if (response.status === 404) {
                return null; // Article not found
            }
            throw new Error(`Wikipedia API error: ${response.status}`);
        }

        const data = await response.json();
        return {
            title: data.title,
            extract: data.extract,
            description: data.description,
            thumbnail: data.thumbnail?.source || null,
            url: data.content_urls?.desktop?.page || null,
            coordinates: data.coordinates ? {
                lat: data.coordinates.lat,
                lng: data.coordinates.lon
            } : null
        };
    } catch (error) {
        console.warn(`⚠️  Could not fetch "${title}" (${lang}):`, (error as Error).message);
        return null;
    }
}

// Fetch data for all landmarks
async function enrichFromWikipedia() {
    console.log('📚 Fetching landmark data from Wikipedia...\n');

    const enrichedData: any[] = [];

    for (const landmark of LANDMARKS) {
        console.log(`  → ${landmark}`);

        // Fetch in Italian (primary) and English (secondary)
        const [itData, enData] = await Promise.all([
            fetchWikiSummary(landmark, 'it'),
            fetchWikiSummary(landmark, 'en')
        ]);

        if (itData || enData) {
            enrichedData.push({
                id: `wiki-${landmark.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
                name: itData?.title || enData?.title || landmark,
                name_en: enData?.title || null,
                type: 'Monumento / Sito Storico',
                description_it: itData?.extract || null,
                description_en: enData?.extract || null,
                short_description: itData?.description || enData?.description || null,
                thumbnail: itData?.thumbnail || enData?.thumbnail || null,
                wikipedia_url_it: itData?.url || null,
                wikipedia_url_en: enData?.url || null,
                coords: itData?.coordinates || enData?.coordinates || null,
                source: 'Wikipedia'
            });
            console.log(`    ✅ Found`);
        } else {
            console.log(`    ❌ Not found`);
        }

        // Rate limiting: wait 200ms between requests
        await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Save to file
    const outputPath = path.join(process.cwd(), 'src/data/wikipedia_places.json');
    fs.writeFileSync(outputPath, JSON.stringify(enrichedData, null, 2), 'utf-8');
    console.log(`\n💾 Saved ${enrichedData.length} enriched landmarks to: ${outputPath}`);

    return enrichedData;
}

// Run
enrichFromWikipedia()
    .then(() => console.log('\n✨ Wikipedia enrichment complete!'))
    .catch((err) => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
