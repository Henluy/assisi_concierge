import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { createAdminClient } from '@/lib/supabase';

async function verifyProfiles() {
    console.log("🕵️ Verifying 'profiles' table...");
    const supabase = createAdminClient();
    if (!supabase) {
        console.error("❌ Supabase client not initialized.");
        return;
    }
    const { error } = await supabase.from('profiles').select('*').limit(1);

    if (error) {
        console.error("❌ Error accessing 'profiles':", error);
    } else {
        console.log("✅ 'profiles' table exists and is accessible.");
    }
}

verifyProfiles();
