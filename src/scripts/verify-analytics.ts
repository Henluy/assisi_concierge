import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function setup() {
    console.log('🧪 Testing Analytics Table...');
    const { error } = await supabase.from('analytics_events').insert({
        event_type: 'test_setup',
        category: 'system',
        label: 'deployment_check'
    });

    if (error) {
        console.error('❌ Analytics table missing or not writable:', error.message);
        console.log('⚠️ Please run the SQL in `supabase/migrations/init_analytics.sql` in your Supabase Dashboard SQL Editor.');
    } else {
        console.log('✅ Analytics table is ready and writable.');
    }
}

setup();
