
import { NextRequest, NextResponse } from 'next/server';
import { searchPlaces } from '@/lib/google-places';

// Cache duration: 1 hour (aggressive caching for map performance)
const CACHE_DURATION = 60 * 60;

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const keyword = searchParams.get('keyword') || undefined;

    if (!type) {
        return NextResponse.json({ error: 'Missing type parameter' }, { status: 400 });
    }

    const results = await searchPlaces(type, keyword);

    // Set aggressive cache headers for map performance
    const headers = {
        'Cache-Control': `public, s-maxage=${CACHE_DURATION}, stale-while-revalidate=${CACHE_DURATION * 2}`,
    };

    if (results) {
        return NextResponse.json({ data: results }, { headers });
    } else {
        // Fallback for demo when API key is missing or quota exceeded
        return NextResponse.json({ warning: 'Using fallback data', data: [] }, { status: 200, headers });
    }
}
