import { createBrowserClient } from '@supabase/ssr';
import { createClient as createSupabaseClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Singleton instance for browser-side Supabase client
 * Uses @supabase/ssr for cookie-based authentication
 */
let browserClient: SupabaseClient | null = null;

/**
 * Creates or returns existing client for browser-side usage
 * Uses @supabase/ssr createBrowserClient for proper cookie-based auth
 * This ensures the session is synced with the server middleware
 */
export const createClient = (): SupabaseClient => {
    // Return existing instance if in browser and already created
    if (typeof window !== 'undefined' && browserClient) {
        return browserClient;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase public credentials missing.');
    }

    // Use @supabase/ssr's createBrowserClient for cookie-based auth
    const client = createBrowserClient(supabaseUrl, supabaseAnonKey);

    // Store as singleton only in browser
    if (typeof window !== 'undefined') {
        browserClient = client;
    }

    return client;
};

/**
 * Creates a client with the service role key (ADMIN ONLY - Server-side only)
 */
export const createAdminClient = (): SupabaseClient => {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error('SUPABASE_SERVICE_ROLE_KEY or URL missing');
    }
    return createSupabaseClient(supabaseUrl, supabaseServiceKey);
};
