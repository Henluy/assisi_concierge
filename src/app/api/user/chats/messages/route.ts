import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) return NextResponse.json({ error: 'SessionId required' }, { status: 400 });

    const supabase = createAdminClient();
    const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    const { sessionId, role, content } = body;

    if (!sessionId || !role || !content) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Save Message
    const { data, error } = await supabase
        .from('chat_messages')
        .insert({ session_id: sessionId, role, content })
        .select();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Update session timestamp
    await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);

    return NextResponse.json(data[0]);
}
