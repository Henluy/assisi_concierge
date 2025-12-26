import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase public credentials missing.');
}

/**
 * Creates a client with the anonymous key (safe for client-side/public usage)
 */
export const createClient = () => {
    return createSupabaseClient(supabaseUrl!, supabaseAnonKey!);
};

/**
 * Creates a client with the service role key (ADMIN ONLY - Server-side only)
 */
export const createAdminClient = () => {
    if (!supabaseServiceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY missing');
    return createSupabaseClient(supabaseUrl!, supabaseServiceKey);
};

// Deprecated: For backward compatibility during refactor, aliases to public client
// export const supabase = createClient(); 
// COMMENTED OUT TO FORCE REFACTOR
