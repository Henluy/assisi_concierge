import { createClient } from '@/lib/supabase';
import { NextResponse } from 'next/server';

// POST /api/postcard/generate
// Generates a shareable postcard with user's journey stats
export async function POST(request: Request) {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's journey stats
        const { count: totalCheckIns } = await supabase
            .from('user_check_ins')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id);

        const { data: badges } = await supabase
            .from('user_badges')
            .select('badge_icon, badge_type')
            .eq('user_id', user.id);

        const { data: recentLocations } = await supabase
            .from('user_check_ins')
            .select('location_name')
            .eq('user_id', user.id)
            .order('checked_in_at', { ascending: false })
            .limit(3);

        // Generate postcard data (in production, this could call an image generation API)
        const postcardData = {
            title: {
                en: "My Assisi Journey",
                it: "Il Mio Viaggio ad Assisi",
                fr: "Mon Voyage à Assise",
                de: "Meine Assisi-Reise",
                es: "Mi Viaje a Asís"
            },
            stats: {
                locations: totalCheckIns || 0,
                badges: badges?.length || 0,
                badgeIcons: badges?.map(b => b.badge_icon).join(' ') || '🏆'
            },
            highlights: recentLocations?.map(l => l.location_name) || [],
            generatedAt: new Date().toISOString()
        };

        // Save to database for sharing
        const shareToken = crypto.randomUUID();
        const { error: insertError } = await supabase
            .from('user_postcards')
            .insert({
                user_id: user.id,
                title: postcardData.title,
                locations_visited: totalCheckIns || 0,
                share_token: shareToken
            });

        if (insertError) {
            console.error('[Postcard] Insert error:', insertError);
        }

        return NextResponse.json({
            success: true,
            postcard: postcardData,
            shareUrl: `/postcard/${shareToken}`,
            shareToken
        });

    } catch (error) {
        console.error('[Postcard Generate] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
