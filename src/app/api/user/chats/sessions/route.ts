import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) return NextResponse.json({ error: 'UserId required' }, { status: 400 });

    const supabase = createAdminClient();
    const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
    const body = await req.json();
    const { userId, title } = body;

    if (!userId) return NextResponse.json({ error: 'UserId required' }, { status: 400 });

    const supabase = createAdminClient();
    const { data, error } = await supabase
        .from('chat_sessions')
        .insert({ user_id: userId, title: title || 'Nuova Conversazione' })
        .select();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data[0]);
}
