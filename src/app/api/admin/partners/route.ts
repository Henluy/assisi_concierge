import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function GET() {
    try {
        const supabase = createAdminClient();
        const { data, error } = await supabase
            .from('partners')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json(data);
    } catch (error) {
        console.error('Admin Partners Fetch Error:', error);
        return NextResponse.json({ error: 'Failed to fetch partners' }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, status } = body;

        if (!id || !status) {
            return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
        }

        const supabase = createAdminClient();

        // If approving, update the auth user metadata
        if (status === 'approved') {
            const { error: authError } = await supabase.auth.admin.updateUserById(id, {
                user_metadata: { status: 'approved' }
            });
            if (authError) {
                console.error('Auth User Update Error:', authError);
            }
        }

        const { error } = await supabase
            .from('partners')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Admin Partner Update Error:', error);
        return NextResponse.json({ error: 'Failed to update partner' }, { status: 500 });
    }
}
