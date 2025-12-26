import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { event_type, category, label, session_id, metadata } = body;

        const supabase = createAdminClient();
        if (!supabase) {
            return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
        }

        const { error } = await supabase.from('analytics_events').insert({
            event_type,
            category,
            label,
            session_id,
            metadata
        });

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Analytics Error:', error);
        return NextResponse.json({ error: 'Failed to track event' }, { status: 500 });
    }
}
