import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');
        const supabase = createAdminClient();

        let request = supabase
            .from('knowledge_vectors')
            .select('id, content, metadata')
            .order('id', { ascending: false });

        if (query) {
            request = request.ilike('content', `%${query}%`);
        }

        const { data, error } = await request.limit(50);

        if (error) throw error;
        return NextResponse.json(data);
    } catch (error) {
        console.error('Admin Knowledge Fetch Error:', error);
        return NextResponse.json({ error: 'Failed to fetch knowledge' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

        const supabase = createAdminClient();
        const { error } = await supabase
            .from('knowledge_vectors')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Admin Knowledge Delete Error:', error);
        return NextResponse.json({ error: 'Failed to delete knowledge' }, { status: 500 });
    }
}
