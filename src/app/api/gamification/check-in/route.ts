import { createClient } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import { BADGES } from '@/data/badges';

interface CheckIn {
    location_type: string;
}

// POST /api/gamification/check-in
// Body: { location_id, location_name, location_type, latitude?, longitude? }
export async function POST(request: Request) {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { location_id, location_name, location_type, latitude, longitude } = body;

        if (!location_id || !location_name) {
            return NextResponse.json({ error: 'Missing location_id or location_name' }, { status: 400 });
        }

        // 1. Record the check-in
        const { error: checkInError } = await supabase
            .from('user_check_ins')
            .upsert({
                user_id: user.id,
                location_id,
                location_name,
                location_type: location_type || 'unknown',
                latitude,
                longitude
            }, {
                onConflict: 'user_id,location_id,DATE(checked_in_at)'
            });

        if (checkInError) {
            console.error('[Check-in] Error:', checkInError);
            // Ignore duplicate errors (already checked in today)
            if (!checkInError.message.includes('duplicate')) {
                return NextResponse.json({ error: checkInError.message }, { status: 500 });
            }
        }

        // 2. Count check-ins to check for badge eligibility
        const { data: checkIns } = await supabase
            .from('user_check_ins')
            .select('location_type')
            .eq('user_id', user.id);

        const totalCheckIns = checkIns?.length || 0;
        const churchCheckIns = checkIns?.filter((c: CheckIn) => c.location_type === 'church').length || 0;
        const restaurantCheckIns = checkIns?.filter((c: CheckIn) => c.location_type === 'restaurant').length || 0;
        const museumCheckIns = checkIns?.filter((c: CheckIn) => c.location_type === 'museum').length || 0;

        // 3. Check for new badges to award
        const newlyEarnedBadges: string[] = [];

        for (const badge of BADGES) {
            let qualifies = false;

            if (badge.requirement === 'church' && churchCheckIns >= badge.threshold) qualifies = true;
            if (badge.requirement === 'restaurant' && restaurantCheckIns >= badge.threshold) qualifies = true;
            if (badge.requirement === 'museum' && museumCheckIns >= badge.threshold) qualifies = true;
            if (badge.requirement === 'any' && totalCheckIns >= badge.threshold) qualifies = true;

            if (qualifies) {
                // Try to insert badge (will fail silently if already exists due to UNIQUE constraint)
                const { error: badgeError } = await supabase
                    .from('user_badges')
                    .upsert({
                        user_id: user.id,
                        badge_type: badge.type,
                        badge_name: badge.name,
                        badge_icon: badge.icon,
                        metadata: { location_name }
                    }, {
                        onConflict: 'user_id,badge_type'
                    });

                if (!badgeError) {
                    newlyEarnedBadges.push(badge.type);
                }
            }
        }

        return NextResponse.json({
            success: true,
            totalCheckIns,
            newlyEarnedBadges,
            stats: {
                churches: churchCheckIns,
                restaurants: restaurantCheckIns,
                museums: museumCheckIns
            }
        });

    } catch (error) {
        console.error('[Check-in API] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// GET /api/gamification/check-in - Get user's badges and stats
export async function GET() {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch badges
        const { data: badges } = await supabase
            .from('user_badges')
            .select('*')
            .eq('user_id', user.id)
            .order('earned_at', { ascending: false });

        // Fetch check-ins count
        const { count: totalCheckIns } = await supabase
            .from('user_check_ins')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id);

        return NextResponse.json({
            badges: badges || [],
            totalCheckIns: totalCheckIns || 0
        });

    } catch (error) {
        console.error('[Gamification GET] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
