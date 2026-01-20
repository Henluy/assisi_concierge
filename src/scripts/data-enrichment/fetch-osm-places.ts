/**
 * Assisi Data Enrichment Script
 * 
 * Fetches POI data from OpenStreetMap (Overpass API) for Assisi, Italy.
 * Categories: tourism, amenity, historic, religion
 * 
 * Usage: npx tsx src/scripts/data-enrichment/fetch-osm-places.ts
 */

import * as fs from 'fs';
import * as path from 'path';

// Assisi bounding box (approximate)
const ASSISI_BBOX = {
    south: 43.04,
    west: 12.55,
    north: 43.09,
    east: 12.65
};

// Overpass API endpoint
const OVERPASS_API = 'https://overpass-api.de/api/interpreter';

// Query to fetch various POI types
const buildOverpassQuery = () => {
    const bbox = `${ASSISI_BBOX.south},${ASSISI_BBOX.west},${ASSISI_BBOX.north},${ASSISI_BBOX.east}`;

    return `
[out:json][timeout:60];
(
  // Tourism
  node["tourism"~"attraction|museum|viewpoint|artwork|gallery"](${bbox});
  way["tourism"~"attraction|museum|viewpoint|artwork|gallery"](${bbox});
  
  // Historic sites
  node["historic"~"monument|memorial|castle|ruins|archaeological_site|church"](${bbox});
  way["historic"~"monument|memorial|castle|ruins|archaeological_site|church"](${bbox});
  
  // Religious buildings
  node["amenity"="place_of_worship"](${bbox});
  way["amenity"="place_of_worship"](${bbox});
  
  // Restaurants and cafes
  node["amenity"~"restaurant|cafe|bar"](${bbox});
  
  // Shops (artisan, bakery, etc.)
  node["shop"~"bakery|wine|deli|craft|books|gift"](${bbox});
  
  // Parking
  node["amenity"="parking"](${bbox});
  way["amenity"="parking"](${bbox});
);
out center;
`;
};

// Map OSM tags to our place types
const mapOsmToPlaceType = (tags: Record<string, string>): string => {
    if (tags.historic === 'church' || tags.amenity === 'place_of_worship') {
        return tags.denomination === 'catholic' ? 'Chiesa Cattolica' : 'Edificio Religioso';
    }
    if (tags.historic === 'castle') return 'Fortezza / Castello';
    if (tags.historic === 'monument' || tags.historic === 'memorial') return 'Monumento';
    if (tags.historic === 'ruins' || tags.historic === 'archaeological_site') return 'Sito Archeologico';
    if (tags.tourism === 'museum') return 'Museo';
    if (tags.tourism === 'viewpoint') return 'Punto Panoramico';
    if (tags.tourism === 'artwork' || tags.tourism === 'gallery') return 'Arte';
    if (tags.amenity === 'restaurant') return 'Ristorante';
    if (tags.amenity === 'cafe') return 'Caffetteria';
    if (tags.amenity === 'bar') return 'Bar';
    if (tags.amenity === 'parking') return 'Parcheggio';
    if (tags.shop === 'bakery') return 'Panetteria';
    if (tags.shop === 'wine') return 'Enoteca';
    if (tags.shop) return 'Bottega';
    return 'Altro';
};

// Extract coordinates from OSM element
const getCoords = (element: any): { lat: number; lng: number } | null => {
    if (element.lat && element.lon) {
        return { lat: element.lat, lng: element.lon };
    }
    if (element.center) {
        return { lat: element.center.lat, lng: element.center.lon };
    }
    return null;
};

// Main fetch function
async function fetchOsmPlaces() {
    console.log('🗺️  Fetching POI data from OpenStreetMap (Overpass API)...\n');

    const query = buildOverpassQuery();

    try {
        const response = await fetch(OVERPASS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `data=${encodeURIComponent(query)}`
        });

        if (!response.ok) {
            throw new Error(`Overpass API error: ${response.status}`);
        }

        const data = await response.json();
        console.log(`✅ Received ${data.elements.length} raw elements from OSM\n`);

        // Transform to our format
        const places = data.elements
            .filter((el: any) => el.tags && el.tags.name) // Only named places
            .map((el: any, index: number) => {
                const coords = getCoords(el);
                if (!coords) return null;

                return {
                    id: `osm-${el.id}`,
                    name: el.tags.name,
                    name_en: el.tags['name:en'] || null,
                    name_it: el.tags['name:it'] || el.tags.name,
                    type: mapOsmToPlaceType(el.tags),
                    description: el.tags.description || el.tags['description:it'] || null,
                    coords,
                    opening_hours: el.tags.opening_hours || null,
                    website: el.tags.website || el.tags['contact:website'] || null,
                    phone: el.tags.phone || el.tags['contact:phone'] || null,
                    address: el.tags['addr:street']
                        ? `${el.tags['addr:street']} ${el.tags['addr:housenumber'] || ''}, ${el.tags['addr:city'] || 'Assisi'}`
                        : null,
                    osm_tags: el.tags, // Keep original tags for reference
                    source: 'OpenStreetMap'
                };
            })
            .filter(Boolean);

        // Group by type for summary
        const byType: Record<string, number> = {};
        places.forEach((p: any) => {
            byType[p.type] = (byType[p.type] || 0) + 1;
        });

        console.log('📊 Places by category:');
        Object.entries(byType)
            .sort((a, b) => b[1] - a[1])
            .forEach(([type, count]) => {
                console.log(`   ${type}: ${count}`);
            });

        // Save to file
        const outputPath = path.join(process.cwd(), 'src/data/osm_places.json');
        fs.writeFileSync(outputPath, JSON.stringify(places, null, 2), 'utf-8');
        console.log(`\n💾 Saved ${places.length} places to: ${outputPath}`);

        return places;

    } catch (error) {
        console.error('❌ Error fetching OSM data:', error);
        throw error;
    }
}

// Run
fetchOsmPlaces()
    .then(() => console.log('\n✨ OSM data enrichment complete!'))
    .catch((err) => process.exit(1));
