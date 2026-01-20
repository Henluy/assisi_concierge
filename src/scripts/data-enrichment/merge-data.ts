/**
 * Data Merge Script
 * 
 * Combines data from multiple sources (existing places, OSM, Wikipedia)
 * into a single enriched dataset.
 * 
 * Usage: npx tsx src/scripts/data-enrichment/merge-data.ts
 */

import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'src/data');

// Load JSON file safely
function loadJson(filename: string): any[] {
    const filepath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filepath)) {
        console.warn(`⚠️  File not found: ${filename}`);
        return [];
    }
    return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
}

// Normalize name for matching
function normalizeName(name: string): string {
    return name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove accents
        .replace(/[^a-z0-9]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Calculate distance between two coordinates (Haversine formula)
function getDistance(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const R = 6371; // Earth's radius in km
    const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
    const dLon = (coord2.lng - coord1.lng) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
}

// Find matching place by name or proximity
function findMatch(place: any, candidates: any[]): any | null {
    const normalizedName = normalizeName(place.name);

    // Try exact name match first
    for (const candidate of candidates) {
        if (normalizeName(candidate.name) === normalizedName) {
            return candidate;
        }
    }

    // Try partial name match
    for (const candidate of candidates) {
        const candidateName = normalizeName(candidate.name);
        if (normalizedName.includes(candidateName) || candidateName.includes(normalizedName)) {
            return candidate;
        }
    }

    // Try proximity match (within 50 meters)
    if (place.coords) {
        for (const candidate of candidates) {
            if (candidate.coords) {
                const distance = getDistance(place.coords, candidate.coords);
                if (distance < 0.05) { // 50 meters
                    return candidate;
                }
            }
        }
    }

    return null;
}

// Merge data from all sources
async function mergeData() {
    console.log('🔀 Merging data from multiple sources...\n');

    // Load all data sources
    const existingPlaces = loadJson('places_extended.json');
    const osmPlaces = loadJson('osm_places.json');
    const wikiPlaces = loadJson('wikipedia_places.json');

    console.log(`📦 Loaded:`);
    console.log(`   - Existing places: ${existingPlaces.length}`);
    console.log(`   - OSM places: ${osmPlaces.length}`);
    console.log(`   - Wikipedia places: ${wikiPlaces.length}`);

    // Start with existing places as base
    const mergedPlaces = existingPlaces.map((place: any) => ({
        ...place,
        sources: place.sources || ['manual']
    }));

    // Enrich existing places with Wikipedia data
    let wikiMatches = 0;
    for (const wikiPlace of wikiPlaces) {
        const match = findMatch(wikiPlace, mergedPlaces);
        if (match) {
            // Merge Wikipedia data into existing place
            match.description_en = wikiPlace.description_en || match.description_en;
            match.thumbnail = wikiPlace.thumbnail || match.thumbnail;
            match.wikipedia_url_it = wikiPlace.wikipedia_url_it;
            match.wikipedia_url_en = wikiPlace.wikipedia_url_en;
            if (!match.sources.includes('Wikipedia')) {
                match.sources.push('Wikipedia');
            }
            wikiMatches++;
        }
    }
    console.log(`\n🔗 Matched ${wikiMatches} places with Wikipedia data`);

    // Add new places from OSM that don't exist yet
    let newFromOsm = 0;
    const existingIds = new Set(mergedPlaces.map((p: any) => normalizeName(p.name)));

    for (const osmPlace of osmPlaces) {
        const normalizedName = normalizeName(osmPlace.name);
        if (!existingIds.has(normalizedName)) {
            // This is a new place, add it
            mergedPlaces.push({
                ...osmPlace,
                sources: ['OpenStreetMap']
            });
            existingIds.add(normalizedName);
            newFromOsm++;
        }
    }
    console.log(`➕ Added ${newFromOsm} new places from OSM`);

    // Save merged data
    const outputPath = path.join(DATA_DIR, 'places_enriched.json');
    fs.writeFileSync(outputPath, JSON.stringify(mergedPlaces, null, 2), 'utf-8');
    console.log(`\n💾 Saved ${mergedPlaces.length} total places to: ${outputPath}`);

    // Generate summary
    const byType: Record<string, number> = {};
    mergedPlaces.forEach((p: any) => {
        byType[p.type] = (byType[p.type] || 0) + 1;
    });

    console.log('\n📊 Final dataset by category:');
    Object.entries(byType)
        .sort((a, b) => b[1] - a[1])
        .forEach(([type, count]) => {
            console.log(`   ${type}: ${count}`);
        });
}

// Run
mergeData()
    .then(() => console.log('\n✨ Data merge complete!'))
    .catch((err) => {
        console.error('❌ Error:', err);
        process.exit(1);
    });
